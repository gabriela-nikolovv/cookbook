import type { BlockDraft, DraftPhoto, IngredientDraft, Recipe, RecipeDraft } from '../types/recipe'

export const newKey = () => crypto.randomUUID()

export const newIngredient = (): IngredientDraft => ({ key: newKey(), quantity: '', unit: '', name: '', description: '' })

export const newBlock = (type: BlockDraft['type']): BlockDraft => ({
  key: newKey(),
  type,
  heading: '',
  text: '',
  photo: null,
  caption: '',
  timerMinutes: '',
})

export const emptyDraft = (): RecipeDraft => ({
  id: newKey(),
  title: '',
  description: '',
  category: '',
  preparationTime: '',
  cookingTime: '',
  servings: '',
  difficulty: '',
  status: 'draft',
  cover: null,
  tagIds: [],
  ingredients: [newIngredient()],
  blocks: [newBlock('instruction')],
})

const stored = (path: string | null | undefined): DraftPhoto => (path ? { path } : null)
const text = (value: string | number | null | undefined) => (value == null ? '' : String(value))

export function toDraft(recipe: Recipe): RecipeDraft {
  return {
    id: recipe.id,
    title: recipe.title,
    description: text(recipe.description),
    category: recipe.category,
    preparationTime: text(recipe.preparation_time),
    cookingTime: text(recipe.cooking_time),
    servings: text(recipe.servings),
    difficulty: text(recipe.difficulty),
    status: recipe.status,
    cover: stored(recipe.cover_image_path),
    tagIds: recipe.tags.map((tag) => tag.id),
    ingredients: recipe.ingredients.map((item) => ({
      key: item.id,
      quantity: text(item.quantity),
      unit: text(item.unit),
      name: item.name,
      description: text(item.description),
    })),
    blocks: recipe.cooking_blocks.map((block) => {
      const content: Partial<Record<string, string | number>> = block.content
      return {
        key: block.id,
        type: block.type,
        heading: text(content.heading),
        text: text(content.text),
        photo: stored(content.image_path as string | undefined),
        caption: text(content.image_caption),
        timerMinutes: content.timer_seconds ? String(Number(content.timer_seconds) / 60) : '',
      }
    }),
  }
}

const hasText = (...values: string[]) => values.some((value) => value.trim())
export const usedIngredients = (draft: RecipeDraft) =>
  draft.ingredients.filter((i) => hasText(i.name, i.quantity, i.unit, i.description))
/** Blocks left completely empty are not saved. */
export const usedBlocks = (draft: RecipeDraft) =>
  draft.blocks.filter((b) => b.photo || hasText(b.heading, b.text, b.caption, b.timerMinutes))

/** Returns the first problem, or null when the draft can be saved. */
export function findProblem(draft: RecipeDraft): string | null {
  if (!draft.title.trim()) return 'Give the recipe a title.'
  if (!draft.category) return 'Choose Sweet or Savory.'
  const whole = (value: string, min: number) => !value || (Number.isInteger(Number(value)) && Number(value) >= min)
  if (!whole(draft.preparationTime, 0) || !whole(draft.cookingTime, 0)) return 'Times must be whole minutes.'
  if (!whole(draft.servings, 1)) return 'Servings must be a whole number, 1 or more.'
  if (usedIngredients(draft).some((i) => !i.name.trim())) return 'Every ingredient needs a name.'
  for (const block of usedBlocks(draft)) {
    if (block.type === 'image') {
      if (!block.photo) return 'Every photo block needs a photo.'
    } else if (!block.text.trim()) return 'Every step, note and tip needs some text.'
    if (block.timerMinutes && !(Number(block.timerMinutes) > 0)) return 'A timer must be more than 0 minutes.'
  }
  return null
}

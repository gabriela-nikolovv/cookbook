import type { BlockDraft, DraftPhoto, IngredientDraft, Recipe, RecipeDraft } from '../types/recipe'
import { joinSections, splitSections } from './steps'

export const newKey = () => crypto.randomUUID()

export const newIngredient = (): IngredientDraft => ({ key: newKey(), quantity: '', name: '', description: '' })

export const newBlock = (type: BlockDraft['type']): BlockDraft => ({
  key: newKey(),
  type,
  heading: '',
  text: '',
  photo: null,
  caption: '',
})

export const emptyDraft = (): RecipeDraft => ({
  id: newKey(),
  title: '',
  description: '',
  category: '',
  status: 'draft',
  cover: null,
  tagIds: [],
  notes: '',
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
    status: recipe.status,
    cover: stored(recipe.cover_image_path),
    tagIds: recipe.tags.map((tag) => tag.id),
    notes: text(recipe.notes),
    ingredients: recipe.ingredients.map((item) => ({
      key: item.id,
      spice: item.unit === 'spice',
      quantity: text(item.quantity),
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
      }
    }),
  }
}

const hasText = (...values: string[]) => values.some((value) => value.trim())
export const usedIngredients = (draft: RecipeDraft) =>
  draft.ingredients.filter((i) => hasText(i.name, i.quantity, i.description))
const filled = (b: BlockDraft) => (b.type === 'image' ? Boolean(b.photo) : Boolean(b.photo) || hasText(b.heading, b.text, b.caption))

/**
 * Blocks left completely empty are not saved, nor is a photo block without its photo.
 * A part without a name stays while it has steps, so they are not moved into the part above.
 */
export const usedBlocks = (draft: RecipeDraft) =>
  joinSections(
    splitSections(draft.blocks).map(({ part, blocks }) => {
      const used = blocks.filter(filled)
      return { part: part && (used.length || filled(part)) ? part : undefined, blocks: used }
    }),
  )

/** Returns the first problem, or null when the draft can be saved. Cooking text is never required. */
export function findProblem(draft: RecipeDraft): string | null {
  if (!draft.title.trim()) return 'Give the recipe a title.'
  if (!draft.category) return 'Choose Sweet or Savory.'
  if (usedIngredients(draft).some((i) => !i.name.trim())) return 'Every ingredient needs a name.'
  return null
}

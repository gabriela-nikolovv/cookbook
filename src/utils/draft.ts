import type { BlockDraft, DraftPhoto, IngredientDraft, Lang, Recipe, RecipeDraft, TextDraft } from '../types/recipe'
import { inLanguage, languageNames, languages } from './localize'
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

export const emptyText = (): TextDraft => ({
  title: '',
  description: '',
  notes: '',
  ingredients: [newIngredient()],
  blocks: [newBlock('instruction')],
})

export const emptyDraft = (): RecipeDraft => ({
  id: newKey(),
  category: '',
  status: 'draft',
  cover: null,
  gallery: [],
  tagIds: [],
  texts: { en: emptyText(), bg: emptyText() },
})

/**
 * One wording changed in the preview. `id` is an ingredient's or a block's key, 'notes'
 * with the line's number as `field`, or empty for the title and description.
 */
export function editText(old: TextDraft, id: string, field: string, value: string): TextDraft {
  if (!id) return { ...old, [field]: value }
  if (id === 'notes') {
    // Numbered as shown, without the empty lines. An emptied line goes.
    const lines = old.notes.split('\n').filter((line) => line.trim())
    lines[Number(field)] = value
    return { ...old, notes: lines.filter(Boolean).join('\n') }
  }
  const changed = <T extends { key: string }>(items: T[]) =>
    items.map((item) => (item.key === id ? { ...item, [field]: value } : item))
  return { ...old, ingredients: changed(old.ingredients), blocks: changed(old.blocks) }
}

const stored = (path: string | null | undefined): DraftPhoto => (path ? { path } : null)
const text = (value: string | number | null | undefined) => (value == null ? '' : String(value))

function toText(recipe: Recipe, lang: Lang): TextDraft {
  const { title, description, notes, ingredients, blocks } = inLanguage(recipe, lang)
  if (!title && !ingredients.length && !blocks.length) return emptyText()
  return {
    title,
    description,
    notes,
    ingredients: ingredients.map((item) => ({
      key: item.id,
      spice: item.unit === 'spice',
      quantity: text(item.quantity),
      name: item.name,
      description: text(item.description),
    })),
    blocks: blocks.map((block) => {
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

export const toDraft = (recipe: Recipe): RecipeDraft => ({
  id: recipe.id,
  category: recipe.category,
  status: recipe.status,
  cover: stored(recipe.cover_image_path),
  gallery: (recipe.gallery ?? []).map((path) => ({ path })),
  tagIds: recipe.tags.map((tag) => tag.id),
  texts: { en: toText(recipe, 'en'), bg: toText(recipe, 'bg') },
})

const hasText = (...values: string[]) => values.some((value) => value.trim())
export const usedIngredients = ({ ingredients }: TextDraft) =>
  ingredients.filter((i) => hasText(i.name, i.quantity, i.description))
const filled = (b: BlockDraft) => (b.type === 'image' ? Boolean(b.photo) : Boolean(b.photo) || hasText(b.heading, b.text, b.caption))

/**
 * Blocks left completely empty are not saved, nor is a photo block without its photo.
 * A part without a name stays while it has steps, so they are not moved into the part above.
 */
export const usedBlocks = ({ blocks }: TextDraft) =>
  joinSections(
    splitSections(blocks).map(({ part, blocks }) => {
      const used = blocks.filter(filled)
      return { part: part && (used.length || filled(part)) ? part : undefined, blocks: used }
    }),
  )

export const isWritten = (value: TextDraft) =>
  hasText(value.title, value.description, value.notes) || usedIngredients(value).length > 0 || usedBlocks(value).length > 0

/** Returns the first problem, or null when the draft can be saved. One language is enough. */
export function findProblem(draft: RecipeDraft): { message: string; lang?: Lang } | null {
  const written = languages.filter((lang) => isWritten(draft.texts[lang]))
  if (!written.length) return { message: 'Give the recipe a title.' }
  for (const lang of written) {
    const value = draft.texts[lang]
    if (!value.title.trim()) return { message: `Give the ${languageNames[lang]} version a title.`, lang }
    if (usedIngredients(value).some((i) => !i.name.trim()))
      return { message: `Every ${languageNames[lang]} ingredient needs a name.`, lang }
  }
  if (!draft.category) return { message: 'Choose Sweet or Savory.' }
  return null
}

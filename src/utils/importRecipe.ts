// Reads a recipe file made with the prompt in lib/prompt.ts.
import type { BlockDraft, Category, Lang, TextDraft } from '../types/recipe'
import { newBlock, newIngredient } from './draft'

export interface ImportedRecipe {
  lang: Lang
  category: Category | ''
  /** Tag addresses, such as "bread-dough". */
  tags: string[]
  text: TextDraft
}

type Json = Record<string, unknown>

const object = (value: unknown): Json => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Json) : {})
const list = (value: unknown, name: string): unknown[] => {
  if (value === undefined || value === null || value === '') return []
  if (!Array.isArray(value)) throw new Error(`"${name}" should be a list.`)
  return value
}
const words = (value: unknown) => (typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : '')

function ingredients(value: unknown, name: string, spice: boolean) {
  return list(value, name).map((entry, index) => {
    const item = object(entry)
    const found = words(item.name)
    if (!found) throw new Error(`Number ${index + 1} in "${name}" has no "name".`)
    return { ...newIngredient(), spice, name: found, quantity: words(item.quantity), description: words(item.detail) }
  })
}

const block = (type: BlockDraft['type'], heading: string, text: string): BlockDraft => ({ ...newBlock(type), heading, text })

function blocks(value: unknown): BlockDraft[] {
  const parts = list(value, 'parts').map(object)
  return parts.flatMap((part) => {
    const name = words(part.name)
    const wait = words(part.then_wait)
    const steps = list(part.steps, 'steps').flatMap((entry) => {
      const step = object(entry)
      return [
        block('instruction', words(step.title), words(step.text)),
        ...list(step.tips, 'tips').map((tip) => block('note', '', words(tip))),
        ...list(step.important, 'important').map((warning) => block('warning', '', words(warning))),
      ]
    })
    // A recipe made in one go needs no part heading.
    const heading = parts.length > 1 || name || wait ? [block('part', name, wait)] : []
    return [...heading, ...steps]
  })
}

/** Throws an Error saying in plain words what is wrong with the file. */
export function readRecipeFile(content: string): ImportedRecipe {
  // An AI often wraps the file in ``` marks or adds a sentence around it.
  const from = content.indexOf('{')
  const to = content.lastIndexOf('}')
  if (from < 0 || to < from) throw new Error('This is not a recipe file. It should start with { and end with }.')
  let data: Json
  try {
    data = object(JSON.parse(content.slice(from, to + 1)))
  } catch {
    throw new Error('The file is damaged: a comma, quote or bracket is missing or extra. Ask the AI to make it again.')
  }

  const lang = words(data.language).toLowerCase()
  if (lang !== 'en' && lang !== 'bg') throw new Error('The file does not say its language: "language" should be "en" or "bg".')
  const title = words(data.title)
  if (!title) throw new Error('The file has no "title".')

  const category = words(data.category).toLowerCase()
  const cooking = blocks(data.parts)
  const shopping = [...ingredients(data.ingredients, 'ingredients', false), ...ingredients(data.spices, 'spices', true)]
  return {
    lang,
    category: category === 'sweet' || category === 'savory' ? category : '',
    tags: list(data.tags, 'tags').map((tag) => words(tag).toLowerCase()),
    text: {
      title,
      description: words(data.description),
      notes: list(data.notes, 'notes').map(words).filter(Boolean).join('\n'),
      ingredients: shopping.length ? shopping : [newIngredient()],
      blocks: cooking.length ? cooking : [newBlock('instruction')],
    },
  }
}

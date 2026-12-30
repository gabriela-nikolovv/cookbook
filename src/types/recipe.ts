export type Category = 'sweet' | 'savory'
export type RecipeStatus = 'draft' | 'published'
export type Lang = 'en' | 'bg'

export interface Tag {
  id: string
  name: string
  name_bg: string | null
  slug: string
}

export interface Ingredient {
  id: string
  language: Lang
  name: string
  quantity: string | null
  /** 'spice' for the folded spices list; there are no units. */
  unit: string | null
  description: string | null
  position: number
}

interface BlockBase {
  id: string
  language: Lang
  position: number
}

export interface InstructionBlock extends BlockBase {
  type: 'instruction'
  content: {
    heading?: string
    text: string
    image_path?: string
    image_caption?: string
  }
}

export interface NoteBlock extends BlockBase {
  type: 'note'
  content: { heading?: string; text: string }
}

export interface WarningBlock extends BlockBase {
  type: 'warning'
  content: { heading?: string; text: string }
}

export interface ImageBlock extends BlockBase {
  type: 'image'
  content: { image_path: string; image_caption?: string }
}

/** Starts a part, such as "Day 1". `text` is what to wait for once it is done. */
export interface PartBlock extends BlockBase {
  type: 'part'
  content: { heading: string; text?: string }
}

export type CookingBlock = InstructionBlock | NoteBlock | WarningBlock | ImageBlock | PartBlock

/** What a card in the library needs. A language without a title has not been written yet. */
export interface RecipeSummary {
  id: string
  slug: string
  title: string | null
  title_bg: string | null
  description: string | null
  description_bg: string | null
  category: Category
  cover_image_path: string | null
  status: RecipeStatus
  tags: Tag[]
}

/** Ingredients and cooking blocks of both languages; see `inLanguage`. */
export interface Recipe extends RecipeSummary {
  notes: string | null
  notes_bg: string | null
  /** Extra photos, after the cover. */
  gallery: string[]
  ingredients: Ingredient[]
  cooking_blocks: CookingBlock[]
}

export interface RecipeFilters {
  search: string
  category: Category | null
  tags: string[]
}

/** A photo in the form: already stored, or chosen and waiting to be uploaded. */
export type DraftPhoto = { path: string } | { blob: Blob; url: string } | null

export interface IngredientDraft {
  key: string
  spice?: boolean
  quantity: string
  name: string
  description: string
}

export interface BlockDraft {
  key: string
  type: CookingBlock['type']
  heading: string
  text: string
  photo: DraftPhoto
  caption: string
}

/** Everything written in one language. */
export interface TextDraft {
  title: string
  description: string
  notes: string
  ingredients: IngredientDraft[]
  blocks: BlockDraft[]
}

/** The recipe form. Inputs are kept as text until saving. */
export interface RecipeDraft {
  id: string
  category: Category | ''
  status: RecipeStatus
  cover: DraftPhoto
  gallery: NonNullable<DraftPhoto>[]
  tagIds: string[]
  texts: Record<Lang, TextDraft>
}

export type Category = 'sweet' | 'savory'
export type RecipeStatus = 'draft' | 'published'

export interface Tag {
  id: string
  name: string
  slug: string
}

export interface Ingredient {
  id: string
  name: string
  quantity: string | null
  /** 'spice' for the folded spices list; there are no units. */
  unit: string | null
  description: string | null
  position: number
}

interface BlockBase {
  id: string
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

/** What a card in the library needs. */
export interface RecipeSummary {
  id: string
  title: string
  slug: string
  description: string | null
  category: Category
  cover_image_path: string | null
  tags: Tag[]
}

export interface Recipe extends RecipeSummary {
  status: RecipeStatus
  notes: string | null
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

/** The recipe form. Inputs are kept as text until saving. */
export interface RecipeDraft {
  id: string
  title: string
  description: string
  category: Category | ''
  status: RecipeStatus
  cover: DraftPhoto
  tagIds: string[]
  notes: string
  ingredients: IngredientDraft[]
  blocks: BlockDraft[]
}

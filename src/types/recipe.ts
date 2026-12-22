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
    timer_seconds?: number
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

export type CookingBlock = InstructionBlock | NoteBlock | WarningBlock | ImageBlock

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
  preparation_time: number | null
  cooking_time: number | null
  servings: number | null
  difficulty: string | null
  status: RecipeStatus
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
  quantity: string
  unit: string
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
  timerMinutes: string
}

/** The recipe form. Inputs are kept as text until saving. */
export interface RecipeDraft {
  id: string
  title: string
  description: string
  category: Category | ''
  preparationTime: string
  cookingTime: string
  servings: string
  difficulty: string
  status: RecipeStatus
  cover: DraftPhoto
  tagIds: string[]
  ingredients: IngredientDraft[]
  blocks: BlockDraft[]
}

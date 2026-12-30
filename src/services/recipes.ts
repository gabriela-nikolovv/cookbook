import { supabase } from '../lib/supabase'
import type { Lang, Recipe, RecipeFilters, RecipeSummary, Tag } from '../types/recipe'

export const IMAGE_BUCKET = 'recipe-images'

const TAGS = 'recipe_tags(tags(id,name,name_bg,slug))'
const SUMMARY = `id,slug,title,title_bg,description,description_bg,category,cover_image_path,status,created_at,${TAGS}`
const FULL = `*,${TAGS},ingredients(*),cooking_blocks(*)`

type Row = Record<string, unknown> & { recipe_tags: { tags: Tag }[] }

function withTags({ recipe_tags, ...recipe }: Row) {
  return { ...recipe, tags: recipe_tags.map((link) => link.tags).sort((a, b) => a.name.localeCompare(b.name)) }
}

function toRecipe(row: Row): Recipe {
  const recipe = withTags(row) as unknown as Recipe
  recipe.ingredients.sort((a, b) => a.position - b.position)
  recipe.cooking_blocks.sort((a, b) => a.position - b.position)
  return recipe
}

/** Published recipes matching the search, the category and ALL of the tags. */
export async function listRecipes({ search, category, tags }: RecipeFilters, lang: Lang): Promise<RecipeSummary[]> {
  const { data, error } = await supabase
    .rpc('search_recipes', { search, category_filter: category, tag_slugs: tags, lang })
    .select(SUMMARY)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data as unknown as Row[]).map((row) => withTags(row) as unknown as RecipeSummary)
}

/** Every recipe the current user may see, drafts included for the admin. */
export async function listAllRecipes(): Promise<RecipeSummary[]> {
  const { data, error } = await supabase.from('recipes').select(SUMMARY).order('updated_at', { ascending: false })
  if (error) throw error
  return (data as unknown as Row[]).map((row) => withTags(row) as unknown as RecipeSummary)
}

async function findRecipe(column: 'slug' | 'id', value: string): Promise<Recipe | null> {
  // The database only returns drafts to the admin.
  const { data, error } = await supabase.from('recipes').select(FULL).eq(column, value).maybeSingle()
  if (error) throw error
  return data ? toRecipe(data as unknown as Row) : null
}

export const getRecipeBySlug = (slug: string) => findRecipe('slug', slug)
export const getRecipeById = (id: string) => findRecipe('id', id)

/** Most used first. A tag also counts the recipes of the tags under it, as the filter does. */
export async function listTags(): Promise<Tag[]> {
  // "*" rather than a list of columns: parent_id only exists once the ready-made tags are added.
  const { data, error } = await supabase.from('tags').select('*,recipe_tags(recipe_id)')
  if (error) throw error
  const rows = data as unknown as (Tag & { parent_id?: string | null; recipe_tags: { recipe_id: string }[] })[]
  const uses = (id: string) =>
    new Set(rows.filter((tag) => tag.id === id || tag.parent_id === id).flatMap((tag) => tag.recipe_tags.map((link) => link.recipe_id))).size
  const count = new Map(rows.map((tag) => [tag.id, uses(tag.id)]))
  return rows
    .sort((a, b) => count.get(b.id)! - count.get(a.id)! || a.name.localeCompare(b.name))
    .map(({ id, name, name_bg, slug }) => ({ id, name, name_bg, slug }))
}

export function imageUrl(path: string | null | undefined): string | null {
  // A photo still waiting to be uploaded is shown as it is.
  if (path?.startsWith('blob:')) return path
  return path ? supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl : null
}

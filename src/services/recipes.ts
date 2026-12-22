// Stage 3 replaces these bodies with Supabase queries. The signatures stay.
import type { Recipe, RecipeFilters, RecipeSummary, Tag } from '../types/recipe'
import { sampleRecipes } from './sampleRecipes'

export async function listRecipes({ search, category, tags }: RecipeFilters): Promise<RecipeSummary[]> {
  const query = search.trim().toLowerCase()
  return sampleRecipes.filter(
    (recipe) =>
      (!category || recipe.category === category) &&
      tags.every((slug) => recipe.tags.some((tag) => tag.slug === slug)) &&
      `${recipe.title}\n${recipe.description ?? ''}`.toLowerCase().includes(query),
  )
}

export async function getRecipeBySlug(slug: string): Promise<Recipe | null> {
  return sampleRecipes.find((recipe) => recipe.slug === slug) ?? null
}

export async function listTags(): Promise<Tag[]> {
  const bySlug = new Map(sampleRecipes.flatMap((recipe) => recipe.tags).map((tag) => [tag.slug, tag]))
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name))
}

/** Turns a stored image path into a URL. Stage 3 resolves it through Supabase Storage. */
export function imageUrl(path: string | null | undefined): string | null {
  return path ?? null
}

import type { Lang, Recipe, RecipeSummary, Tag } from '../types/recipe'

export const languages: Lang[] = ['en', 'bg']
export const languageNames: Record<Lang, string> = { en: 'English', bg: 'Български' }

export const titleIn = (recipe: RecipeSummary, lang: Lang) => (lang === 'bg' ? recipe.title_bg : recipe.title) ?? ''
export const descriptionIn = (recipe: RecipeSummary, lang: Lang) =>
  (lang === 'bg' ? recipe.description_bg : recipe.description) ?? ''
export const tagName = (tag: Tag, lang: Lang) => (lang === 'bg' ? tag.name_bg : tag.name) ?? ''

/** One language of a recipe. An empty title means it has not been written yet. */
export const inLanguage = (recipe: Recipe, lang: Lang) => ({
  title: titleIn(recipe, lang),
  description: descriptionIn(recipe, lang),
  notes: (lang === 'bg' ? recipe.notes_bg : recipe.notes) ?? '',
  ingredients: recipe.ingredients.filter((item) => item.language === lang),
  blocks: recipe.cooking_blocks.filter((block) => block.language === lang),
})

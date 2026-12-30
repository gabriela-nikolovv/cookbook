// The reverse of importRecipe.ts: one language of the form, in the shape of a recipe file.
import type { Category, Lang, TextDraft } from '../types/recipe'
import { usedBlocks, usedIngredients } from './draft'
import { groupSteps, splitSections } from './steps'

export function toRecipeFile(value: TextDraft, lang: Lang, category: Category | '', tags: string[]): string {
  const ingredients = (spice: boolean) =>
    usedIngredients(value)
      .filter((item) => Boolean(item.spice) === spice)
      .map(({ name, quantity, description }) => ({ name, quantity, detail: description }))

  const parts = splitSections(usedBlocks(value)).map(({ part, blocks }) => ({
    name: part?.heading ?? '',
    steps: groupSteps(blocks).map((group) => {
      const step = group.find((block) => block.type === 'instruction')
      const texts = (type: 'note' | 'warning') =>
        group.filter((block) => block.type === type).map((block) => [block.heading, block.text].filter(Boolean).join(': '))
      return { title: step?.heading ?? '', text: step?.text ?? '', tips: texts('note'), important: texts('warning') }
    }),
    then_wait: part?.text ?? '',
  }))

  return JSON.stringify(
    {
      language: lang,
      title: value.title,
      description: value.description,
      category,
      tags,
      ingredients: ingredients(false),
      spices: ingredients(true),
      notes: value.notes.split('\n').filter((line) => line.trim()),
      parts,
    },
    null,
    2,
  )
}

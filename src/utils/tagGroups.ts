import type { Tag } from '../types/recipe'

const groups: [string, string[]][] = [
  ['Sweets', ['dessert', 'cake', 'cookies', 'chocolate']],
  ['Dishes', ['soup', 'salad', 'pasta', 'bread-dough', 'drinks']],
  ['Meat, fish & eggs', ['meat', 'chicken', 'fish', 'seafood', 'eggs']],
  ['Vegetables & grains', ['vegetables', 'potatoes', 'mushrooms', 'beans-lentils', 'rice']],
  ['Fruit & nuts', ['fruit', 'nuts']],
]

/** Tags by kind, in the order above. Any other tag goes under "Other", by name. */
export function groupTags(tags: Tag[]): { title: string; tags: Tag[] }[] {
  const listed = groups.map(([title, slugs]) => ({
    title,
    tags: slugs.flatMap((slug) => tags.filter((tag) => tag.slug === slug)),
  }))
  const known = new Set(groups.flatMap(([, slugs]) => slugs))
  const other = tags.filter((tag) => !known.has(tag.slug)).sort((a, b) => a.name.localeCompare(b.name))
  return [...listed, { title: 'Other', tags: other }].filter((group) => group.tags.length > 0)
}

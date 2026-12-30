import type { Lang, Tag } from '../types/recipe'
import { tagName } from './localize'

const groups: [TagGroup, string[]][] = [
  ['sweets', ['dessert', 'cake', 'cookies', 'chocolate']],
  ['dishes', ['soup', 'salad', 'pasta', 'bread-dough', 'drinks']],
  ['meat', ['meat', 'chicken', 'fish', 'seafood', 'eggs']],
  ['vegetables', ['vegetables', 'potatoes', 'mushrooms', 'beans-lentils', 'rice']],
  ['fruit', ['fruit', 'nuts']],
]

export type TagGroup = 'sweets' | 'dishes' | 'meat' | 'vegetables' | 'fruit' | 'other'

/** Tags by kind, in the order above. Any other tag goes under "other", by name. */
export function groupTags(tags: Tag[], lang: Lang = 'en'): { group: TagGroup; tags: Tag[] }[] {
  const listed = groups.map(([group, slugs]) => ({
    group,
    tags: slugs.flatMap((slug) => tags.filter((tag) => tag.slug === slug)),
  }))
  const known = new Set(groups.flatMap(([, slugs]) => slugs))
  const other = tags.filter((tag) => !known.has(tag.slug)).sort((a, b) => tagName(a, lang).localeCompare(tagName(b, lang), lang))
  return [...listed, { group: 'other' as const, tags: other }].filter((group) => group.tags.length > 0)
}

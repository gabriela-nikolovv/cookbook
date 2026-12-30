import { ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { useLanguage, useText } from '../hooks/useLanguage'
import type { Category, RecipeFilters, Tag } from '../types/recipe'
import { tagName } from '../utils/localize'
import { SearchField } from './SearchField'

const categories: (Category | null)[] = [null, 'sweet', 'savory']

interface LibraryFiltersProps {
  filters: RecipeFilters
  tags: Tag[]
  onChange: (next: Partial<RecipeFilters>) => void
}

export function LibraryFilters({ filters, tags, onChange }: LibraryFiltersProps) {
  const [open, setOpen] = useState(false)
  // Closed, only the picked tags stay in sight.
  const lang = useLanguage()
  const t = useText()
  // A tag without a name in this language is left out, so the two are never mixed.
  const named = tags.filter((tag) => tagName(tag, lang))
  const shown = open ? named : named.filter((tag) => filters.tags.includes(tag.slug))
  const toggleTag = (slug: string) =>
    onChange({
      tags: filters.tags.includes(slug) ? filters.tags.filter((tag) => tag !== slug) : [...filters.tags, slug],
    })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
        <SearchField value={filters.search} onChange={(search) => onChange({ search })} />

        <div role="group" aria-label={t.category} className="flex gap-7">
          {categories.map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              aria-pressed={filters.category === value}
              onClick={() => onChange({ category: value })}
              className="border-b-2 border-transparent py-2 text-muted transition-colors hover:text-espresso aria-pressed:border-terracotta aria-pressed:text-espresso"
            >
              {t[value ?? 'all']}
            </button>
          ))}
        </div>
      </div>

      {named.length > 0 && (
        <div role="group" aria-label={t.tags} className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex min-h-10 items-center gap-1.5 rounded-full bg-beige px-4 text-sm font-semibold transition-colors hover:text-terracotta-deep"
          >
            {t.tags}
            <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {shown.map((tag) => {
            const selected = filters.tags.includes(tag.slug)
            return (
              <button
                key={tag.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleTag(tag.slug)}
                className="flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm transition-colors hover:border-sage aria-pressed:border-espresso aria-pressed:bg-espresso aria-pressed:text-cream"
              >
                {tagName(tag, lang)}
                {selected && <X aria-hidden="true" className="size-3.5" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

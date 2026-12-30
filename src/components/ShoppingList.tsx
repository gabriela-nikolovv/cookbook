import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useText } from '../hooks/useLanguage'
import type { Ingredient, Lang } from '../types/recipe'
import { Editable } from './Editable'
import { FoldEnd } from './FoldEnd'

interface ShoppingListProps {
  ingredients: Ingredient[]
  checked: string[]
  onToggle: (id: string) => void
  lang?: Lang
}

/** Checked items are only remembered while the page is open. */
export function ShoppingList({ ingredients, checked, onToggle, lang }: ShoppingListProps) {
  const t = useText(lang)
  const [open, setOpen] = useState(false)
  const spices = ingredients.filter((item) => item.unit === 'spice')

  const list = (items: Ingredient[]) => (
    <ul>
      {items.map(({ id, name, quantity, description }) => (
        <li key={id}>
          <label className="flex cursor-pointer items-start gap-3 py-1 text-lg leading-snug sm:text-base transition-opacity has-checked:line-through has-checked:opacity-60">
            <input
              type="checkbox"
              checked={checked.includes(id)}
              onChange={() => onToggle(id)}
              className="mt-px size-4.5 shrink-0 accent-terracotta-deep"
            />
            <span>
              <Editable id={id} field="name" value={name} required />
              {quantity && (
                <span className="ml-2 font-semibold">
                  <Editable id={id} field="quantity" value={quantity} />
                </span>
              )}
              {description && (
                <span className="ml-2 text-base text-muted sm:text-sm">
                  <Editable id={id} field="description" value={description} />
                </span>
              )}
            </span>
          </label>
        </li>
      ))}
    </ul>
  )

  return (
    <div>
      {list(ingredients.filter((item) => item.unit !== 'spice'))}
      {spices.length > 0 && (
        <div data-fold className="mt-4 scroll-mt-20">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex min-h-10 items-center gap-2 font-serif text-2xl"
          >
            <ChevronDown aria-hidden="true" className={`size-4 transition-transform ${open ? '' : '-rotate-90'}`} />
            {t.spices}
          </button>
          {open && (
            <>
              {list(spices)}
              <FoldEnd label={t.hideSpices} onHide={() => setOpen(false)} />
            </>
          )}
        </div>
      )}
    </div>
  )
}

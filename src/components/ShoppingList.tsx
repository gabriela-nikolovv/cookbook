import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { Ingredient } from '../types/recipe'
import { FoldEnd } from './FoldEnd'

interface ShoppingListProps {
  ingredients: Ingredient[]
  checked: string[]
  onToggle: (id: string) => void
}

/** Checked items are only remembered while the page is open. */
export function ShoppingList({ ingredients, checked, onToggle }: ShoppingListProps) {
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
              {name}
              {quantity && <span className="ml-2 font-semibold">{quantity}</span>}
              {description && <span className="ml-2 text-base text-muted sm:text-sm">{description}</span>}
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
            Spices
          </button>
          {open && (
            <>
              {list(spices)}
              <FoldEnd name="spices" onHide={() => setOpen(false)} />
            </>
          )}
        </div>
      )}
    </div>
  )
}

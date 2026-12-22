import type { Ingredient } from '../types/recipe'

/** Checked items are only remembered while the page is open. */
export function ShoppingList({ ingredients }: { ingredients: Ingredient[] }) {
  return (
    <ul className="border-t border-line">
      {ingredients.map(({ id, name, quantity, unit, description }) => (
        <li key={id} className="border-b border-line">
          <label className="flex cursor-pointer items-start gap-4 py-3.5 transition-opacity has-checked:line-through has-checked:opacity-60">
            <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-terracotta-deep" />
            <span>
              {(quantity || unit) && <span className="font-semibold">{[quantity, unit].filter(Boolean).join(' ')} </span>}
              {name}
              {description && <span className="block text-sm text-muted">{description}</span>}
            </span>
          </label>
        </li>
      ))}
    </ul>
  )
}

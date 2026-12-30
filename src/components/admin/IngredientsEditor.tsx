import { Plus } from 'lucide-react'
import type { IngredientDraft } from '../../types/recipe'
import { capitalized } from '../../utils/capitalize'
import { newIngredient } from '../../utils/draft'
import { move } from '../../utils/list'
import { RowControls } from './RowControls'
import { field, secondary } from './styles'

const columns: { key: 'name' | 'quantity' | 'description'; label: string }[] = [
  { key: 'name', label: 'Ingredient' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'description', label: 'Extra detail' },
]

interface Props {
  items: IngredientDraft[]
  onChange: (items: IngredientDraft[]) => void
}

export function IngredientsEditor({ items, onChange }: Props) {
  return (
    <div>
      <ul className="space-y-3 sm:space-y-1.5">
        {items.map((item, index) => (
          <li
            key={item.key}
            className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-1.5 sm:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)_7.5rem]"
          >
            {columns.map(({ key, label }) => (
              <input
                key={key}
                aria-label={`${label} ${index + 1}`}
                placeholder={label}
                value={item[key]}
                onChange={(event) => {
                  // Quantities stay as typed: "g" and "ml" are not sentences.
                  const value = key === 'quantity' ? event.target.value : capitalized(event, item[key])
                  onChange(items.map((other) => (other === item ? { ...item, [key]: value } : other)))
                }}
                className={field}
              />
            ))}
            <RowControls
              name={`ingredient ${index + 1}`}
              index={index}
              count={items.length}
              onMove={(to) => onChange(move(items, index, to))}
              onRemove={() => onChange(items.filter((other) => other !== item))}
            />
          </li>
        ))}
      </ul>
      <button type="button" className={`${secondary} mt-4`} onClick={() => onChange([...items, newIngredient()])}>
        <Plus aria-hidden="true" className="size-4" /> Add ingredient
      </button>
    </div>
  )
}

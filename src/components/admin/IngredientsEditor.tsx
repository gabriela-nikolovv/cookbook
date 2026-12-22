import { Plus } from 'lucide-react'
import type { IngredientDraft } from '../../types/recipe'
import { newIngredient } from '../../utils/draft'
import { move } from '../../utils/list'
import { RowControls } from './RowControls'
import { field, secondary } from './styles'

const columns: { key: 'quantity' | 'unit' | 'name' | 'description'; label: string; width: string }[] = [
  { key: 'quantity', label: 'Quantity', width: 'sm:col-span-2' },
  { key: 'unit', label: 'Unit', width: 'sm:col-span-2' },
  { key: 'name', label: 'Ingredient', width: 'col-span-2 sm:col-span-4' },
  { key: 'description', label: 'Extra detail', width: 'col-span-2 sm:col-span-4' },
]

interface Props {
  items: IngredientDraft[]
  onChange: (items: IngredientDraft[]) => void
}

export function IngredientsEditor({ items, onChange }: Props) {
  return (
    <div>
      <ul>
        {items.map((item, index) => (
          <li key={item.key} className="border-b border-line py-4 first:pt-0">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-12">
              {columns.map(({ key, label, width }) => (
                <input
                  key={key}
                  aria-label={`${label} ${index + 1}`}
                  placeholder={label}
                  value={item[key]}
                  onChange={(event) =>
                    onChange(items.map((other) => (other === item ? { ...item, [key]: event.target.value } : other)))
                  }
                  className={`${field} ${width}`}
                />
              ))}
            </div>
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

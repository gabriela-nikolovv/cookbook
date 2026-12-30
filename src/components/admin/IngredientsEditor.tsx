import { closestCenter, DndContext } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus, Trash2 } from 'lucide-react'
import type { IngredientDraft } from '../../types/recipe'
import { capitalized } from '../../utils/capitalize'
import { newIngredient } from '../../utils/draft'
import { move } from '../../utils/list'
import { Sortable, useDragSensors } from './Sortable'
import { field, icon, secondary } from './styles'

const columns: { key: 'name' | 'quantity' | 'description'; label: string }[] = [
  { key: 'name', label: 'Ingredient' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'description', label: 'Extra detail' },
]

interface Props {
  items: IngredientDraft[]
  onChange: (items: IngredientDraft[]) => void
  noun?: string
  create?: () => IngredientDraft
}

export function IngredientsEditor({ items, onChange, noun = 'ingredient', create = newIngredient }: Props) {
  const sensors = useDragSensors()

  return (
    <div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={({ active, over }) => {
          const at = (key: unknown) => items.findIndex((item) => item.key === key)
          if (over && over.id !== active.id) onChange(move(items, at(active.id), at(over.id)))
        }}
      >
        <SortableContext items={items.map((item) => item.key)} strategy={verticalListSortingStrategy}>
          <ul className="space-y-3 sm:space-y-1.5">
            {items.map((item, index) => (
              <Sortable
                as="li"
                key={item.key}
                id={item.key}
                data={{ type: 'ingredient', key: item.key, list: 'ingredients' }}
                name={`${noun} ${index + 1}`}
                className="flex items-center gap-1"
              >
                {(handle) => (
                  <>
                    {handle}
                    <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,7rem)] items-center gap-1.5 sm:grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,4fr)_2.5rem]">
                      {columns.map(({ key, label }) => (
                        <input
                          key={key}
                          aria-label={`${key === 'name' ? noun : label} ${index + 1}`}
                          placeholder={key === 'name' ? noun[0].toUpperCase() + noun.slice(1) : label}
                          value={item[key]}
                          onChange={(event) => {
                            // Quantities stay as typed: "g" and "ml" are not sentences.
                            const value = key === 'quantity' ? event.target.value : capitalized(event, item[key])
                            onChange(items.map((other) => (other === item ? { ...item, [key]: value } : other)))
                          }}
                          className={field}
                        />
                      ))}
                      <button
                        type="button"
                        className={`${icon} justify-self-end`}
                        onClick={() => onChange(items.filter((other) => other !== item))}
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                        <span className="sr-only">Remove {noun} {index + 1}</span>
                      </button>
                    </div>
                  </>
                )}
              </Sortable>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <button type="button" className={`${secondary} mt-4`} onClick={() => onChange([...items, create()])}>
        <Plus aria-hidden="true" className="size-4" /> Add {noun}
      </button>
    </div>
  )
}

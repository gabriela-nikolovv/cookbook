import { ChevronDown, Plus } from 'lucide-react'
import { useState } from 'react'
import type { IngredientDraft } from '../../types/recipe'
import { newIngredient } from '../../utils/draft'
import { FoldEnd } from '../FoldEnd'
import { IngredientsEditor } from './IngredientsEditor'
import { secondary } from './styles'

interface Props {
  items: IngredientDraft[]
  onChange: (items: IngredientDraft[]) => void
}

const newSpice = () => ({ ...newIngredient(), spice: true })

export function SpicesEditor({ items, onChange }: Props) {
  const [open, setOpen] = useState(true)

  if (!items.length) {
    return (
      <button
        type="button"
        className={`${secondary} mt-6`}
        onClick={() => {
          setOpen(true)
          onChange([newSpice()])
        }}
      >
        <Plus aria-hidden="true" className="size-4" /> Add spices
      </button>
    )
  }

  return (
    <div data-fold className="mt-6 scroll-mt-20">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mb-3 flex min-h-10 items-center gap-2 font-serif text-2xl">
        <ChevronDown aria-hidden="true" className={`size-5 transition-transform ${open ? '' : '-rotate-90'}`} />
        Spices
      </button>
      <div hidden={!open}>
        <IngredientsEditor items={items} onChange={onChange} noun="spice" create={newSpice} />
        <div>
          <FoldEnd label="Hide spices" onHide={() => setOpen(false)} />
        </div>
      </div>
    </div>
  )
}

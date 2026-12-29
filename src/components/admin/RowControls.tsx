import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { icon } from './styles'

interface RowControlsProps {
  name: string
  index: number
  count: number
  onMove: (to: number) => void
  onRemove: () => void
}

export function RowControls({ name, index, count, onMove, onRemove }: RowControlsProps) {
  return (
    <div className="flex justify-end">
      {count > 1 && (
        <>
        <button type="button" className={icon} disabled={index === 0} onClick={() => onMove(index - 1)}>
          <ArrowUp aria-hidden="true" className="size-4" />
          <span className="sr-only">Move {name} up</span>
        </button>
        <button type="button" className={icon} disabled={index === count - 1} onClick={() => onMove(index + 1)}>
          <ArrowDown aria-hidden="true" className="size-4" />
          <span className="sr-only">Move {name} down</span>
        </button>
        </>
      )}
      <button type="button" className={icon} onClick={onRemove}>
        <Trash2 aria-hidden="true" className="size-4" />
        <span className="sr-only">Remove {name}</span>
      </button>
    </div>
  )
}

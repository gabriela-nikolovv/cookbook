import { KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import type { ReactNode } from 'react'
import { icon } from './styles'

/** Mouse and touch drag the handle. From the keyboard: Space, arrow keys, Space. */
export const useDragSensors = () =>
  useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

interface SortableProps {
  id: string
  /** What the drag handlers need to know about this item. */
  data: { type: string; key: string; list: string }
  name: string
  as?: 'div' | 'li'
  className?: string
  children: (handle: ReactNode) => ReactNode
}

export function Sortable({ id, data, name, as: Element = 'div', className = '', children }: SortableProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, isOver, active } =
    useSortable({ id, data })
  // Its own list makes room by itself; an item from another list needs showing where it goes.
  const target = isOver && active?.data.current?.type === data.type && active.data.current.list !== data.list

  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      className={`${icon} touch-none cursor-grab! text-muted active:cursor-grabbing!`}
    >
      <GripVertical aria-hidden="true" className="size-4" />
      <span className="sr-only">Move {name}</span>
    </button>
  )

  return (
    <Element
      ref={(node: HTMLElement | null) => setNodeRef(node)}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`${className} ${isDragging ? 'relative z-10 rounded-xl bg-cream opacity-80' : ''} ${target ? 'rounded-xl outline-2 outline-dashed outline-sage' : ''}`}
    >
      {children(handle)}
    </Element>
  )
}

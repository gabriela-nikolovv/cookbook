import { closestCenter, KeyboardSensor, PointerSensor, pointerWithin, useDroppable, useSensor, useSensors, type CollisionDetection } from '@dnd-kit/core'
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

/** What each kind of dragged item can be dropped on, best first. */
const targets: Record<string, string[]> = { part: ['part'], step: ['head', 'step'], extra: ['extra', 'step'] }

export const collide: CollisionDetection = (args) => {
  const wanted = targets[args.active.data.current?.type] ?? []
  const type = (id: string | number) => args.droppableContainers.find((item) => item.id === id)?.data.current?.type
  // Items in a folded part take no room and cannot be dropped on.
  const droppableContainers = args.droppableContainers.filter(
    (item) => wanted.includes(item.data.current?.type) && args.droppableRects.get(item.id)?.width,
  )
  const within = pointerWithin({ ...args, droppableContainers })
  within.sort((a, b) => wanted.indexOf(type(a.id)) - wanted.indexOf(type(b.id)))
  return args.active.data.current?.type !== 'part' && within.length ? within : closestCenter({ ...args, droppableContainers })
}

/** The top row of a part, which steps can be dropped on. */
export function PartHead({ part, open, children }: { part: string; open: boolean; children: ReactNode }) {
  const { setNodeRef, isOver, active } = useDroppable({ id: `head:${part}`, data: { type: 'head', key: part, open } })
  const target = isOver && active?.data.current?.type === 'step'
  return (
    <div ref={setNodeRef} className={`flex items-center gap-1 rounded-xl ${target ? 'outline-2 outline-dashed outline-sage' : ''}`}>
      {children}
    </div>
  )
}

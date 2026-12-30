import { DndContext, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { ListTree, X } from 'lucide-react'
import { useState } from 'react'
import type { BlockDraft } from '../../types/recipe'
import { stepKey } from '../../utils/reorder'
import { groupSteps, type Section } from '../../utils/steps'
import { collide, PartHead, Sortable, useDragSensors } from './Sortable'
import { icon, secondary } from './styles'

interface Props {
  sections: Section<BlockDraft>[]
  numbers: Map<string, number>
  onDragEnd: (event: DragEndEvent) => void
  /** Scroll the form to a part or step. */
  onJump: (key: string) => void
}

const entry = 'min-h-9 min-w-0 flex-1 truncate text-left hover:text-terracotta-deep'

/** The parts and steps at a glance: beside the form on wide screens, behind a button on small ones. */
export function Outline({ sections, numbers, onDragEnd, onJump }: Props) {
  const [shown, setShown] = useState(false)
  const sensors = useDragSensors()
  const jump = (key: string) => {
    setShown(false)
    onJump(key)
  }

  const stepList = ({ part, blocks }: Section<BlockDraft>) => {
    const steps = groupSteps(blocks)
    const list = part?.key ?? 'start'
    return (
      <SortableContext items={steps.map((group) => `step:${stepKey(group)}`)} strategy={verticalListSortingStrategy}>
        <ol>
          {steps.map((group) => {
            const key = stepKey(group)
            const main = group.find((block) => block.type === 'instruction')
            const name = main?.heading || main?.text.split('\n')[0] || `Step ${numbers.get(key) ?? ''}`
            return (
              <Sortable as="li" key={key} id={`step:${key}`} data={{ type: 'step', key, list }} name={name}>
                {(handle) => (
                  <div className="flex items-center">
                    {handle}
                    <button type="button" className={entry} onClick={() => jump(key)}>
                      {name}
                    </button>
                  </div>
                )}
              </Sortable>
            )
          })}
        </ol>
      </SortableContext>
    )
  }

  return (
    <>
      <button type="button" className={`${secondary} fixed right-4 bottom-36 z-20 bg-cream lg:hidden`} onClick={() => setShown(true)}>
        <ListTree aria-hidden="true" className="size-4" /> Outline
      </button>
      <nav
        aria-label="Outline"
        className={`${shown ? 'fixed' : 'hidden'} inset-y-0 right-0 z-30 w-[min(20rem,85vw)] overflow-y-auto border-l border-line bg-cream p-3 text-sm lg:sticky lg:inset-auto lg:top-20 lg:z-auto lg:block lg:max-h-[calc(100svh-12rem)] lg:w-auto lg:self-start lg:border-0 lg:p-0`}
      >
        <div className="flex items-center justify-between">
          <p className="font-serif text-2xl">Outline</p>
          <button type="button" className={`${icon} lg:hidden`} onClick={() => setShown(false)}>
            <X aria-hidden="true" className="size-4" />
            <span className="sr-only">Close outline</span>
          </button>
        </div>
        <DndContext sensors={sensors} collisionDetection={collide} onDragEnd={onDragEnd}>
          <SortableContext
            items={sections.flatMap((section) => section.part?.key ?? [])}
            strategy={verticalListSortingStrategy}
          >
            {sections.map((section) => {
              const { part } = section
              if (!part) return <div key="start">{stepList(section)}</div>
              const name = part.heading || 'Part'
              return (
                <Sortable key={part.key} id={part.key} data={{ type: 'part', key: part.key, list: 'parts' }} name={name} className="mt-2">
                  {(handle) => (
                    <>
                      <PartHead part={part.key} open>
                        {handle}
                        <button type="button" className={`${entry} font-semibold`} onClick={() => jump(part.key)}>
                          {name}
                        </button>
                      </PartHead>
                      <div className="ml-4 border-l border-line">{stepList(section)}</div>
                    </>
                  )}
                </Sortable>
              )
            })}
          </SortableContext>
        </DndContext>
      </nav>
    </>
  )
}

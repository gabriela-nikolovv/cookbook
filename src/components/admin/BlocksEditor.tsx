import { closestCenter, DndContext, pointerWithin, useDroppable, type CollisionDetection, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { ChevronDown, Plus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { BlockDraft } from '../../types/recipe'
import { capitalized } from '../../utils/capitalize'
import { newBlock } from '../../utils/draft'
import { moveExtra, movePart, moveStep, stepKey } from '../../utils/reorder'
import { groupSteps, splitSections, type Section } from '../../utils/steps'
import { Bullet } from '../Bullet'
import { FoldEnd } from '../FoldEnd'
import { PhotoField } from './PhotoField'
import { Sortable, useDragSensors } from './Sortable'
import { field, icon, label, secondary } from './styles'

const names: Record<BlockDraft['type'], string> = { instruction: 'Step', note: 'Tip', warning: 'Important', image: 'Photo', part: 'Part' }
const extra = 'inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-beige hover:text-espresso'

/** What each kind of dragged item can be dropped on, best first. */
const targets: Record<string, string[]> = { part: ['part'], step: ['head', 'step'], extra: ['extra', 'step'] }

const collide: CollisionDetection = (args) => {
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
function PartHead({ part, open, children }: { part: string; open: boolean; children: ReactNode }) {
  const { setNodeRef, isOver, active } = useDroppable({ id: `head:${part}`, data: { type: 'head', key: part, open } })
  const target = isOver && active?.data.current?.type === 'step'
  return (
    <div ref={setNodeRef} className={`flex items-center gap-1 rounded-xl ${target ? 'outline-2 outline-dashed outline-sage' : ''}`}>
      {children}
    </div>
  )
}

interface Props {
  blocks: BlockDraft[]
  onChange: (update: (blocks: BlockDraft[]) => BlockDraft[]) => void
}

export function BlocksEditor({ blocks, onChange }: Props) {
  // Photos are prepared in the background, so changes apply to the latest list.
  const set = (key: string, change: Partial<BlockDraft>) =>
    onChange((list) => list.map((block) => (block.key === key ? { ...block, ...change } : block)))

  const without = (keys: string[]) => onChange((list) => list.filter((block) => !keys.includes(block.key)))
  /** A tip or important note goes at the end of its step. */
  const addTo = (last: string, type: 'note' | 'warning') =>
    onChange((list) => list.toSpliced(list.findIndex((block) => block.key === last) + 1, 0, newBlock(type)))

  const photoFields = (block: BlockDraft, name: string) =>
    block.photo && (
      <input
        aria-label={`${name} caption`}
        placeholder="Caption"
        value={block.caption}
        onChange={(event) => set(block.key, { caption: capitalized(event, block.caption) })}
        className={field}
      />
    )

  /** A note, tip or photo that belongs to a step. */
  const attached = (block: BlockDraft, name: string, list: string) => (
    <Sortable key={block.key} id={block.key} data={{ type: 'extra', key: block.key, list }} name={name} className="flex items-start gap-1">
      {(handle) => (
        <>
          {handle}
          <div className="min-w-0 flex-1 space-y-2 border-l-2 border-line pl-3">
            <p className="text-sm font-semibold text-muted">{names[block.type]}</p>
            {block.heading && (
              <input
                aria-label={`${name} title`}
                value={block.heading}
                onChange={(event) => set(block.key, { heading: capitalized(event, block.heading) })}
                className={field}
              />
            )}
            {block.type === 'image' ? (
              <>
                <PhotoField name="photo" photo={block.photo} onChange={(photo) => set(block.key, { photo })} />
                {photoFields(block, name)}
              </>
            ) : (
              <textarea
                aria-label={`${name} text`}
                placeholder={block.type === 'note' ? 'Your own tip' : 'What to watch out for'}
                rows={1}
                value={block.text}
                onChange={(event) => set(block.key, { text: capitalized(event, block.text) })}
                className={`${field} field-sizing-content text-sm`}
              />
            )}
          </div>
          <button type="button" className={icon} onClick={() => without([block.key])}>
            <Trash2 aria-hidden="true" className="size-4" />
            <span className="sr-only">Remove {name}</span>
          </button>
        </>
      )}
    </Sortable>
  )

  const sections = splitSections(blocks)
  const parts = sections.filter((section) => section.part)
  // Parts that are folded away while writing the others.
  const [closed, setClosed] = useState<string[]>([])
  const toggle = (key: string) =>
    setClosed((keys) => (keys.includes(key) ? keys.filter((other) => other !== key) : [...keys, key]))

  const sensors = useDragSensors()

  function drop({ active, over }: DragEndEvent) {
    const from = active.data.current
    const to = over?.data.current
    if (!from || !to || active.id === over.id) return
    onChange((list) => {
      if (from.type === 'part') return movePart(list, from.key, to.key)
      if (from.type === 'extra') return moveExtra(list, from.key, to.type === 'extra' ? { extra: to.key } : { step: to.key })
      return moveStep(list, from.key, to.type === 'head' ? { part: to.key, open: to.open } : { step: to.key })
    })
  }

  function addPart() {
    onChange((list) => {
      // The first part takes in the steps already written, so no step is left outside.
      if (!list.some((block) => block.type === 'part')) {
        return [newBlock('part'), ...(list.length ? list : [newBlock('instruction')])]
      }
      return [...list, newBlock('part'), newBlock('instruction')]
    })
  }

  // Only for screen readers. Counted here, because one item can redraw without the rest.
  const numbers = new Map(
    groupSteps(blocks)
      .filter((group) => group.some((block) => block.type === 'instruction'))
      .map((group, index) => [stepKey(group), index + 1]),
  )

  /** Adds a step at the end of a part, or of the steps before the first part. */
  const addStep = (part: string | undefined) =>
    onChange((list) => {
      let at = part ? list.findIndex((block) => block.key === part) + 1 : 0
      while (at < list.length && list[at].type !== 'part') at++
      return list.toSpliced(at, 0, newBlock('instruction'))
    })

  const stepList = ({ part, blocks: inPart }: Section<BlockDraft>) => {
    const steps = groupSteps(inPart)
    const list = part?.key ?? 'start'
    return (
      <>
        <SortableContext items={steps.map((group) => `step:${stepKey(group)}`)} strategy={verticalListSortingStrategy}>
          <ol>
            {steps.map((group) => {
              const main = group.find((block) => block.type === 'instruction')
              const key = stepKey(group)
              const name = `Step ${numbers.get(key)}`
              const extras = group.filter((block) => block !== main)

              return (
                <Sortable
                  as="li"
                  key={key}
                  id={`step:${key}`}
                  data={{ type: 'step', key, list }}
                  name={name}
                  className="space-y-3 border-b border-line py-4 first:pt-0"
                >
                  {(handle) => (
                    <>
                      <div className="flex items-center gap-1">
                        {handle}
                        {main && (
                          <>
                            <h3 className="flex flex-1 items-center gap-2 text-2xl">
                              <Bullet /> Step
                            </h3>
                            <button
                              type="button"
                              className={icon}
                              onClick={() => {
                                if (group.length === 1 || window.confirm('Remove this step with its tips and important notes?'))
                                  without(group.map((block) => block.key))
                              }}
                            >
                              <Trash2 aria-hidden="true" className="size-4" />
                              <span className="sr-only">Remove {name}</span>
                            </button>
                          </>
                        )}
                      </div>
                      {main && (
                        <div className="space-y-2">
                          <input
                            aria-label={`${name} title`}
                            placeholder="Title"
                            value={main.heading}
                            onChange={(event) => set(main.key, { heading: capitalized(event, main.heading) })}
                            className={field}
                          />
                          <textarea
                            aria-label={`${name} text`}
                            placeholder="What do you do in this step?"
                            rows={2}
                            value={main.text}
                            onChange={(event) => set(main.key, { text: capitalized(event, main.text) })}
                            className={`${field} field-sizing-content`}
                          />
                          {photoFields(main, name)}
                        </div>
                      )}

                      <SortableContext items={extras.map((block) => block.key)} strategy={verticalListSortingStrategy}>
                        {extras.map((block) => attached(block, `${names[block.type]} in ${name}`, key))}
                      </SortableContext>

                      {main && (
                        <div className="flex flex-wrap items-center gap-1">
                          {(['note', 'warning'] as const).map((type) => (
                            <button key={type} type="button" className={extra} onClick={() => addTo(group[group.length - 1].key, type)}>
                              <Plus aria-hidden="true" className="size-3.5" /> {names[type]}
                            </button>
                          ))}
                          <PhotoField name="photo" photo={main.photo} onChange={(photo) => set(main.key, { photo })} />
                        </div>
                      )}
                    </>
                  )}
                </Sortable>
              )
            })}
          </ol>
        </SortableContext>
        <button
          type="button"
          className={`${secondary} mt-4`}
          onClick={() => addStep(part?.key)}
        >
          <Plus aria-hidden="true" className="size-4" /> Add step
        </button>
      </>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={collide} onDragEnd={drop}>
      <div className="space-y-8">
        <SortableContext items={parts.map((section) => section.part!.key)} strategy={verticalListSortingStrategy}>
          {sections.map((section) => {
            const { part } = section
            if (!part) return <div key="start">{stepList(section)}</div>

            const partName = part.heading || 'Part'
            const open = !closed.includes(part.key)
            const count = section.blocks.filter((block) => block.type === 'instruction').length

            return (
              <Sortable
                key={part.key}
                id={part.key}
                data={{ type: 'part', key: part.key, list: 'parts' }}
                name={partName}
                className="border-b border-line pb-6"
              >
                {(handle) => (
                  <div data-fold className="scroll-mt-20">
                    <PartHead part={part.key} open={open}>
                      {handle}
                      <button type="button" className={icon} aria-expanded={open} onClick={() => toggle(part.key)}>
                        <ChevronDown aria-hidden="true" className={`size-5 transition-transform ${open ? '' : '-rotate-90'}`} />
                        <span className="sr-only">
                          {open ? 'Hide' : 'Show'} {partName}
                        </span>
                      </button>
                      <input
                        aria-label="Part name"
                        placeholder="Part name, e.g. Day 1 · Cream"
                        value={part.heading}
                        onChange={(event) => set(part.key, { heading: capitalized(event, part.heading) })}
                        className={`${field} min-w-0 font-serif text-2xl`}
                      />
                      <button
                        type="button"
                        className={icon}
                        onClick={() => {
                          if (window.confirm('Remove this part? Its steps are kept.')) without([part.key])
                        }}
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                        <span className="sr-only">Remove {partName}</span>
                      </button>
                    </PartHead>
                    {!open && (
                      <p className="ml-21 mt-1 text-sm text-muted">
                        {count} {count === 1 ? 'step' : 'steps'} hidden
                      </p>
                    )}
                    <div hidden={!open} className="ml-3 mt-4 border-l-2 border-line pl-2 sm:ml-5 sm:pl-4">
                      {stepList(section)}
                      <label className="mt-5 block">
                        <span className={label}>Then wait</span>
                        <input
                          placeholder="e.g. Overnight in the fridge"
                          value={part.text}
                          onChange={(event) => set(part.key, { text: capitalized(event, part.text) })}
                          className={`${field} text-sm`}
                        />
                      </label>
                      <FoldEnd name={part.heading || 'part'} onHide={() => toggle(part.key)} />
                    </div>
                  </div>
                )}
              </Sortable>
            )
          })}
        </SortableContext>

        <button type="button" className={secondary} onClick={addPart}>
          <Plus aria-hidden="true" className="size-4" /> Add part
        </button>
      </div>
    </DndContext>
  )
}

import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { BlockDraft } from '../../types/recipe'
import { newBlock } from '../../utils/draft'
import { move } from '../../utils/list'
import { groupSteps } from '../../utils/steps'
import { PhotoField } from './PhotoField'
import { RowControls } from './RowControls'
import { field, icon, secondary } from './styles'

const names: Record<BlockDraft['type'], string> = { instruction: 'Step', note: 'Note', warning: 'Tip', image: 'Photo' }
const extra = 'inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-beige hover:text-espresso'

interface Props {
  blocks: BlockDraft[]
  onChange: (update: (blocks: BlockDraft[]) => BlockDraft[]) => void
}

export function BlocksEditor({ blocks, onChange }: Props) {
  // Optional fields stay out of sight until asked for.
  const [opened, setOpened] = useState<string[]>([])
  const open = (id: string) => setOpened((ids) => [...ids, id])

  // Photos are prepared in the background, so changes apply to the latest list.
  const set = (key: string, change: Partial<BlockDraft>) =>
    onChange((list) => list.map((block) => (block.key === key ? { ...block, ...change } : block)))

  const steps = groupSteps(blocks)
  const without = (keys: string[]) => onChange((list) => list.filter((block) => !keys.includes(block.key)))
  /** A note or tip goes at the end of its step. */
  const addTo = (last: string, type: 'note' | 'warning') =>
    onChange((list) => list.toSpliced(list.findIndex((block) => block.key === last) + 1, 0, newBlock(type)))

  const photoFields = (block: BlockDraft, name: string) =>
    block.photo && (
      <input
        aria-label={`${name} caption`}
        placeholder="Caption (optional)"
        value={block.caption}
        onChange={(event) => set(block.key, { caption: event.target.value })}
        className={field}
      />
    )

  /** A note, tip or photo that belongs to a step. */
  const attached = (block: BlockDraft, name: string) => (
    <div key={block.key} className="ml-3 flex items-start gap-1 border-l-2 border-line pl-3 sm:ml-5 sm:pl-4">
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-semibold text-muted">{names[block.type]}</p>
        {block.heading && (
          <input
            aria-label={`${name} title`}
            value={block.heading}
            onChange={(event) => set(block.key, { heading: event.target.value })}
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
            placeholder={block.type === 'note' ? 'Your own note' : 'What to watch out for'}
            rows={1}
            value={block.text}
            onChange={(event) => set(block.key, { text: event.target.value })}
            className={`${field} field-sizing-content text-sm`}
          />
        )}
      </div>
      <button type="button" className={icon} onClick={() => without([block.key])}>
        <Trash2 aria-hidden="true" className="size-4" />
        <span className="sr-only">Remove {name}</span>
      </button>
    </div>
  )

  let number = 0
  return (
    <div>
      <ol>
        {steps.map((group, index) => {
          const main = group.find((block) => block.type === 'instruction')
          if (main) number += 1
          const name = `Step ${number}`
          const titled = Boolean(main?.heading) || opened.includes(`${main?.key}:title`)
          const timed = Boolean(main?.timerMinutes) || opened.includes(`${main?.key}:timer`)

          return (
            <li key={main?.key ?? group[0].key} className="space-y-3 border-b border-line py-4 first:pt-0">
              {main && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-2xl lining-nums">{name}</h3>
                    <RowControls
                      name={name}
                      index={index}
                      count={steps.length}
                      onMove={(to) => onChange((list) => move(groupSteps(list), index, to).flat())}
                      onRemove={() => {
                        if (group.length === 1 || window.confirm(`Remove ${name} with its notes and tips?`))
                          without(group.map((block) => block.key))
                      }}
                    />
                  </div>
                  {titled && (
                    <input
                      aria-label={`${name} title`}
                      placeholder="Title"
                      value={main.heading}
                      onChange={(event) => set(main.key, { heading: event.target.value })}
                      className={field}
                    />
                  )}
                  <textarea
                    aria-label={`${name} text`}
                    placeholder="What do you do in this step?"
                    rows={2}
                    value={main.text}
                    onChange={(event) => set(main.key, { text: event.target.value })}
                    className={`${field} field-sizing-content`}
                  />
                  {timed && (
                    <label className="flex items-center gap-3 text-sm">
                      Timer, minutes
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={main.timerMinutes}
                        onChange={(event) => set(main.key, { timerMinutes: event.target.value })}
                        className={`${field} max-w-28`}
                      />
                    </label>
                  )}
                  {photoFields(main, name)}
                </div>
              )}

              {group.filter((block) => block !== main).map((block) => attached(block, `${names[block.type]} in ${name}`))}

              {main && (
                <div className="flex flex-wrap items-center gap-1">
                  {!titled && (
                    <button type="button" className={extra} onClick={() => open(`${main.key}:title`)}>
                      <Plus aria-hidden="true" className="size-3.5" /> Title
                    </button>
                  )}
                  {!timed && (
                    <button type="button" className={extra} onClick={() => open(`${main.key}:timer`)}>
                      <Plus aria-hidden="true" className="size-3.5" /> Timer
                    </button>
                  )}
                  {(['note', 'warning'] as const).map((type) => (
                    <button key={type} type="button" className={extra} onClick={() => addTo(group[group.length - 1].key, type)}>
                      <Plus aria-hidden="true" className="size-3.5" /> {names[type]}
                    </button>
                  ))}
                  <PhotoField name="photo" photo={main.photo} onChange={(photo) => set(main.key, { photo })} />
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <button type="button" className={`${secondary} mt-5`} onClick={() => onChange((list) => [...list, newBlock('instruction')])}>
        <Plus aria-hidden="true" className="size-4" /> Add step
      </button>
    </div>
  )
}

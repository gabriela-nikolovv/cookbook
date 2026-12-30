import { ChevronDown, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { BlockDraft } from '../../types/recipe'
import { capitalized } from '../../utils/capitalize'
import { newBlock } from '../../utils/draft'
import { move } from '../../utils/list'
import { groupSteps, joinSections, splitSections, type Section } from '../../utils/steps'
import { Bullet } from '../Bullet'
import { PhotoField } from './PhotoField'
import { RowControls } from './RowControls'
import { field, icon, label, secondary } from './styles'

const names: Record<BlockDraft['type'], string> = { instruction: 'Step', note: 'Tip', warning: 'Important', image: 'Photo', part: 'Part' }
const extra = 'inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-beige hover:text-espresso'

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

  /** A tip, important note or photo that belongs to a step. */
  const attached = (block: BlockDraft, name: string) => (
    <div key={block.key} className="ml-3 flex items-start gap-1 border-l-2 border-line pl-3 sm:ml-5 sm:pl-4">
      <div className="min-w-0 flex-1 space-y-2">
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
    </div>
  )

  const sections = splitSections(blocks)
  const parts = sections.filter((section) => section.part)
  // Parts that are folded away while writing the others.
  const [closed, setClosed] = useState<string[]>([])
  const toggle = (key: string) =>
    setClosed((keys) => (keys.includes(key) ? keys.filter((other) => other !== key) : [...keys, key]))

  const rearrange = (update: (sections: Section<BlockDraft>[]) => Section<BlockDraft>[]) =>
    onChange((list) => joinSections(update(splitSections(list))))
  const inSection = (key: string | undefined, update: (blocks: BlockDraft[]) => BlockDraft[]) =>
    rearrange((all) => all.map((section) => (section.part?.key === key ? { ...section, blocks: update(section.blocks) } : section)))

  function addPart() {
    onChange((list) => {
      // The first part takes in the steps already written, so no step is left outside.
      if (!list.some((block) => block.type === 'part')) {
        return [newBlock('part'), ...(list.length ? list : [newBlock('instruction')])]
      }
      return [...list, newBlock('part'), newBlock('instruction')]
    })
  }

  let number = 0

  const stepList = ({ part, blocks: inPart }: Section<BlockDraft>) => {
    const steps = groupSteps(inPart)
    return (
      <>
        <ol>
          {steps.map((group, index) => {
            const main = group.find((block) => block.type === 'instruction')
            if (main) number += 1 // only for screen readers
            const name = `Step ${number}`

            return (
              <li key={main?.key ?? group[0].key} className="space-y-3 border-b border-line py-4 first:pt-0">
                {main && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="flex items-center gap-2 text-2xl">
                        <Bullet /> Step
                      </h3>
                      <RowControls
                        name={name}
                        index={index}
                        count={steps.length}
                        onMove={(to) => inSection(part?.key, (list) => move(groupSteps(list), index, to).flat())}
                        onRemove={() => {
                          if (group.length === 1 || window.confirm('Remove this step with its tips and important notes?'))
                            without(group.map((block) => block.key))
                        }}
                      />
                    </div>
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

                {group.filter((block) => block !== main).map((block) => attached(block, `${names[block.type]} in ${name}`))}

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
              </li>
            )
          })}
        </ol>
        <button
          type="button"
          className={`${secondary} mt-4`}
          onClick={() => inSection(part?.key, (list) => [...list, newBlock('instruction')])}
        >
          <Plus aria-hidden="true" className="size-4" /> Add step
        </button>
      </>
    )
  }

  return (
    <div className="space-y-8">
      {sections.map((section) => {
        const { part } = section
        if (!part) return <div key="start">{stepList(section)}</div>

        const index = parts.findIndex((other) => other.part?.key === part.key)
        const partName = part.heading || 'Part'
        const open = !closed.includes(part.key)
        const count = section.blocks.filter((block) => block.type === 'instruction').length

        return (
          <div key={part.key} className="border-b border-line pb-6">
            <div className="flex items-center gap-1">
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
                className={`${field} font-serif text-2xl`}
              />
              <RowControls
                name={partName}
                index={index}
                count={parts.length}
                onMove={(to) =>
                  rearrange((all) => {
                    const loose = all.filter((other) => !other.part)
                    return [...loose, ...move(all.filter((other) => other.part), index, to)]
                  })
                }
                onRemove={() => {
                  if (window.confirm('Remove this part? Its steps are kept.')) without([part.key])
                }}
              />
            </div>
            {!open && (
              <p className="ml-11 mt-1 text-sm text-muted">
                {count} {count === 1 ? 'step' : 'steps'} hidden
              </p>
            )}
            <div hidden={!open} className="ml-3 mt-4 border-l-2 border-line pl-3 sm:ml-5 sm:pl-4">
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
            </div>
          </div>
        )
      })}

      <button type="button" className={secondary} onClick={addPart}>
        <Plus aria-hidden="true" className="size-4" /> Add part
      </button>
    </div>
  )
}

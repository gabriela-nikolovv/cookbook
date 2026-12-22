import { Plus } from 'lucide-react'
import type { BlockDraft } from '../../types/recipe'
import { newBlock } from '../../utils/draft'
import { move } from '../../utils/list'
import { PhotoField } from './PhotoField'
import { RowControls } from './RowControls'
import { field, secondary } from './styles'

const names: Record<BlockDraft['type'], string> = {
  instruction: 'Step',
  note: 'Personal note',
  warning: 'Important tip',
  image: 'Photo',
}

interface Props {
  blocks: BlockDraft[]
  onChange: (update: (blocks: BlockDraft[]) => BlockDraft[]) => void
}

export function BlocksEditor({ blocks, onChange }: Props) {
  // Photos are prepared in the background, so changes apply to the latest list.
  const set = (key: string, change: Partial<BlockDraft>) =>
    onChange((list) => list.map((block) => (block.key === key ? { ...block, ...change } : block)))

  return (
    <div>
      <ol className="space-y-5">
        {blocks.map((block, index) => (
          <li key={block.key} className="space-y-3 rounded-2xl border border-line p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-2xl">{names[block.type]}</h3>
              <RowControls
                name={`block ${index + 1}`}
                index={index}
                count={blocks.length}
                onMove={(to) => onChange((list) => move(list, index, to))}
                onRemove={() => onChange((list) => list.filter((other) => other.key !== block.key))}
              />
            </div>
            {block.type !== 'image' && (
              <>
                <input
                  aria-label={`Heading ${index + 1}`}
                  placeholder="Heading (optional)"
                  value={block.heading}
                  onChange={(event) => set(block.key, { heading: event.target.value })}
                  className={field}
                />
                <textarea
                  aria-label={`Text ${index + 1}`}
                  placeholder="Text"
                  rows={3}
                  value={block.text}
                  onChange={(event) => set(block.key, { text: event.target.value })}
                  className={field}
                />
              </>
            )}
            {block.type === 'instruction' && (
              <label className="flex items-center gap-3 text-sm">
                Timer, minutes (optional)
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={block.timerMinutes}
                  onChange={(event) => set(block.key, { timerMinutes: event.target.value })}
                  className={`${field} max-w-28`}
                />
              </label>
            )}
            {(block.type === 'instruction' || block.type === 'image') && (
              <>
                <PhotoField name="photo" photo={block.photo} onChange={(photo) => set(block.key, { photo })} />
                {block.photo && (
                  <input
                    aria-label={`Caption ${index + 1}`}
                    placeholder="Caption (optional)"
                    value={block.caption}
                    onChange={(event) => set(block.key, { caption: event.target.value })}
                    className={field}
                  />
                )}
              </>
            )}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-3">
        {(Object.keys(names) as BlockDraft['type'][]).map((type) => (
          <button
            key={type}
            type="button"
            className={secondary}
            onClick={() => onChange((list) => [...list, newBlock(type)])}
          >
            <Plus aria-hidden="true" className="size-4" /> {names[type]}
          </button>
        ))}
      </div>
    </div>
  )
}

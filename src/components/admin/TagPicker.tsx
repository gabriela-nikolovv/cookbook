import { useEffect, useState } from 'react'
import { text } from '../../lib/text'
import { createTag } from '../../services/admin'
import { listTags } from '../../services/recipes'
import type { Tag } from '../../types/recipe'
import { capitalized } from '../../utils/capitalize'
import { groupTags } from '../../utils/tagGroups'
import { field, secondary } from './styles'

interface Props {
  selected: string[]
  onChange: (update: (ids: string[]) => string[]) => void
}

export function TagPicker({ selected, onChange }: Props) {
  const [tags, setTags] = useState<Tag[]>([])
  const [name, setName] = useState('')
  const [nameBg, setNameBg] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    listTags().then(setTags, () => setError('The tags could not be loaded.'))
  }, [])

  const toggle = (id: string) =>
    onChange((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))

  async function add() {
    const wanted = name.trim().toLowerCase()
    if (!wanted || busy) return
    setError('')
    const existing = tags.find((tag) => tag.name.toLowerCase() === wanted)
    if (existing) {
      if (!selected.includes(existing.id)) toggle(existing.id)
      setName('')
      setNameBg('')
      return
    }
    setBusy(true)
    try {
      const tag = await createTag(name, nameBg)
      setTags((list) => [...list, tag])
      toggle(tag.id)
      setName('')
      setNameBg('')
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="space-y-3">
        {groupTags(tags).map((group) => (
          <div key={group.group} role="group" aria-label={text.en.tagGroups[group.group]}>
            <p aria-hidden="true" className="mb-1.5 text-sm text-muted">{text.en.tagGroups[group.group]}</p>
            <div className="flex flex-wrap gap-2">
              {group.tags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={selected.includes(tag.id)}
                  onClick={() => toggle(tag.id)}
                  className="min-h-10 rounded-full border border-line px-4 text-sm hover:border-sage aria-pressed:border-espresso aria-pressed:bg-espresso aria-pressed:text-cream"
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex max-w-lg flex-wrap gap-2 sm:flex-nowrap">
        {[
          { label: 'New tag', value: name, set: setName },
          { label: 'In Bulgarian', value: nameBg, set: setNameBg },
        ].map(({ label, value, set }) => (
          <input
            key={label}
            aria-label={label}
            placeholder={label}
            value={value}
            onChange={(event) => set(capitalized(event, value))}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              void add()
            }}
            className={field}
          />
        ))}
        <button type="button" className={secondary} disabled={busy} onClick={() => void add()}>
          Add
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-terracotta-deep">{error}</p>}
    </div>
  )
}

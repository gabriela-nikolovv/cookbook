import { ImagePlus, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { imageUrl } from '../../services/recipes'
import type { DraftPhoto } from '../../types/recipe'
import { prepareImage } from '../../utils/image'
import { Photo } from '../Photo'
import { secondary } from './styles'

interface PhotoFieldProps {
  name: string
  photo: DraftPhoto
  onChange: (photo: DraftPhoto) => void
  /** More buttons beside the photo's own. */
  children?: ReactNode
}

export function PhotoField({ name, photo, onChange, children }: PhotoFieldProps) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function choose(file: File | undefined) {
    if (!file) return
    setError('')
    setBusy(true)
    try {
      const blob = await prepareImage(file)
      onChange({ blob, url: URL.createObjectURL(blob) })
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      {photo && (
        <Photo
          src={'url' in photo ? photo.url : imageUrl(photo.path)}
          alt={`Preview of the ${name}`}
          className="mb-3 aspect-4/3 w-full max-w-sm rounded-2xl"
        />
      )}
      <div className="flex flex-wrap gap-3">
        <label className={`${secondary} cursor-pointer focus-within:outline-2`}>
          <ImagePlus aria-hidden="true" className="size-4" />
          {busy ? 'Preparing photo' : photo ? `Replace ${name}` : `Add ${name}`}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              void choose(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>
        {photo && (
          <button type="button" className={secondary} onClick={() => onChange(null)}>
            <Trash2 aria-hidden="true" className="size-4" /> Remove {name}
          </button>
        )}
        {children}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-terracotta-deep">{error}</p>}
    </div>
  )
}

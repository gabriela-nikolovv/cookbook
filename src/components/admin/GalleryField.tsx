import { ImagePlus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { imageUrl } from '../../services/recipes'
import type { DraftPhoto } from '../../types/recipe'
import { prepareImage } from '../../utils/image'
import { Photo } from '../Photo'
import { icon, secondary } from './styles'

type Added = NonNullable<DraftPhoto>

interface Props {
  photos: Added[]
  onChange: (update: (photos: Added[]) => Added[]) => void
}

/** The extra photos, seen after the cover on the recipe page. Several can be chosen at once. */
export function GalleryField({ photos, onChange }: Props) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function choose(files: File[]) {
    setError('')
    setBusy(true)
    for (const file of files) {
      try {
        const blob = await prepareImage(file)
        onChange((list) => [...list, { blob, url: URL.createObjectURL(blob) }])
      } catch (problem) {
        setError(`${file.name}: ${(problem as Error).message}`)
      }
    }
    setBusy(false)
  }

  return (
    <div className="mt-4">
      {photos.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-3">
          {photos.map((photo, index) => {
            const key = 'url' in photo ? photo.url : photo.path
            return (
              <li key={key} className="relative">
                <Photo
                  src={'url' in photo ? photo.url : imageUrl(photo.path)}
                  alt={`Extra photo ${index + 1}`}
                  className="size-28 rounded-2xl"
                />
                <button
                  type="button"
                  className={`${icon} absolute top-1 right-1 size-8! bg-cream/90`}
                  onClick={() => onChange((list) => list.filter((other) => other !== photo))}
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  <span className="sr-only">Remove extra photo {index + 1}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <label className={`${secondary} cursor-pointer focus-within:outline-2`}>
        <ImagePlus aria-hidden="true" className="size-4" />
        {busy ? 'Preparing photos' : 'Add more photos'}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            void choose([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-terracotta-deep">{error}</p>}
    </div>
  )
}

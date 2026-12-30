import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useText } from '../hooks/useLanguage'
import { useSwipe } from '../hooks/useSwipe'
import { PhotoArrows } from './PhotoArrows'

interface Props {
  src: string
  alt: string
  /** Given when there are more photos to move between. */
  onStep?: (step: 1 | -1) => void
  onClose: () => void
}

/** The whole photo on a full screen. A tap anywhere, or Escape, closes it; a swipe or arrow moves on. */
export function PhotoViewer({ src, alt, onStep, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const t = useText()
  const swipe = useSwipe((step) => onStep?.(step))

  useEffect(() => {
    dialog.current?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-label={alt || t.recipePhoto}
      onClose={onClose}
      onClick={() => dialog.current?.close()}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') onStep?.(1)
        if (event.key === 'ArrowLeft') onStep?.(-1)
      }}
      {...swipe}
      className="page-enter m-0 h-dvh max-h-none w-full max-w-none cursor-zoom-out touch-pan-y bg-espresso"
    >
      <img src={src} alt={alt} draggable={false} className="size-full object-contain" />
      {onStep && <PhotoArrows onStep={onStep} />}
      <button type="button" className="fixed top-3 right-3 grid size-11 place-items-center rounded-full bg-cream text-espresso">
        <X aria-hidden="true" className="size-5" />
        <span className="sr-only">{t.closePhoto}</span>
      </button>
    </dialog>
  )
}

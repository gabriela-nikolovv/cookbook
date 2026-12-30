import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useText } from '../hooks/useLanguage'

/** The whole photo on a full screen. A tap anywhere, or Escape, closes it. */
export function PhotoViewer({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const t = useText()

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
      className="page-enter m-0 h-dvh max-h-none w-full max-w-none cursor-zoom-out bg-espresso"
    >
      <img src={src} alt={alt} className="size-full object-contain" />
      <button type="button" className="fixed top-3 right-3 grid size-11 place-items-center rounded-full bg-cream text-espresso">
        <X aria-hidden="true" className="size-5" />
        <span className="sr-only">{t.closePhoto}</span>
      </button>
    </dialog>
  )
}

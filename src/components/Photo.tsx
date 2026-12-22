import { useState } from 'react'

interface PhotoProps {
  src: string | null
  alt: string
  className?: string
  /** Load immediately. Use for the main photo of a page. */
  priority?: boolean
}

/** A photo that fills its frame, or a drawn plate when there is none or it fails to load. */
export function Photo({ src, alt, className = '', priority = false }: PhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return (
      <div className={`grid place-items-center overflow-hidden bg-beige ${className}`} aria-hidden="true">
        <svg viewBox="0 0 200 200" className="h-3/5 max-w-3/5 text-sage" fill="none" stroke="currentColor">
          <circle cx="100" cy="100" r="96" className="fill-cream" strokeOpacity="0.45" />
          <circle cx="100" cy="100" r="66" strokeOpacity="0.55" />
          <circle cx="100" cy="100" r="62" strokeOpacity="0.25" />
        </svg>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailedSrc(src)}
      className={`bg-beige object-cover ${className}`}
    />
  )
}

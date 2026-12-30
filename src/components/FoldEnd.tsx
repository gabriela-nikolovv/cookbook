import { ChevronUp } from 'lucide-react'

/** Hides a long section from its end. The section is marked with data-fold. */
export function FoldEnd({ name, onHide }: { name: string; onHide: () => void }) {
  return (
    <button
      type="button"
      className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition-colors hover:bg-beige hover:text-espresso"
      onClick={(event) => {
        const section = event.currentTarget.closest('[data-fold]')
        onHide()
        // Once it has folded, bring its top back if it is out of sight.
        requestAnimationFrame(() => section?.scrollIntoView({ block: 'nearest' }))
      }}
    >
      <ChevronUp aria-hidden="true" className="size-4" /> Hide {name}
    </button>
  )
}

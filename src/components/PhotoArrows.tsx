import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useText } from '../hooks/useLanguage'

const arrow =
  'absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center text-cream opacity-90 drop-shadow-[0_0_3px_rgb(0_0_0/0.55)] transition-opacity hover:opacity-100'

/** Arrows over both sides of a photo. They go round: after the last comes the first. */
export function PhotoArrows({ onStep }: { onStep: (step: 1 | -1) => void }) {
  const t = useText()
  return (
    <>
      {([-1, 1] as const).map((step) => (
        <button
          key={step}
          type="button"
          className={`${arrow} ${step < 0 ? 'left-1' : 'right-1'}`}
          onClick={(event) => {
            event.stopPropagation()
            onStep(step)
          }}
        >
          {step < 0 ? <ChevronLeft aria-hidden="true" className="size-8" strokeWidth={1.5} /> : <ChevronRight aria-hidden="true" className="size-8" strokeWidth={1.5} />}
          <span className="sr-only">{step < 0 ? t.previousPhoto : t.nextPhoto}</span>
        </button>
      ))}
    </>
  )
}

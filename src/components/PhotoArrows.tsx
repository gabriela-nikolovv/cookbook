import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useText } from '../hooks/useLanguage'

const arrow =
  'absolute top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-cream/70 text-espresso backdrop-blur-[4px] transition-colors hover:bg-cream'

/** Arrows over both sides of a photo. They go round: after the last comes the first. */
export function PhotoArrows({ onStep }: { onStep: (step: 1 | -1) => void }) {
  const t = useText()
  return (
    <>
      {([-1, 1] as const).map((step) => (
        <button
          key={step}
          type="button"
          className={`${arrow} ${step < 0 ? 'left-3' : 'right-3'}`}
          onClick={(event) => {
            event.stopPropagation()
            onStep(step)
          }}
        >
          {step < 0 ? <ChevronLeft aria-hidden="true" className="size-5" /> : <ChevronRight aria-hidden="true" className="size-5" />}
          <span className="sr-only">{step < 0 ? t.previousPhoto : t.nextPhoto}</span>
        </button>
      ))}
    </>
  )
}

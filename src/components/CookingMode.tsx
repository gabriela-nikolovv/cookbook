import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTimers } from '../hooks/useTimers'
import type { CookingBlock } from '../types/recipe'
import { groupSteps } from '../utils/steps'
import { Block } from './CookingBlocks'

const button =
  'inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold transition-colors hover:border-sage hover:bg-beige disabled:opacity-30'

interface CookingModeProps {
  title: string
  blocks: CookingBlock[]
  shoppingList: ReactNode
  onClose: () => void
}

/** One step at a time in large type, with the notes and tips that follow it. */
export function CookingMode({ title, blocks, shoppingList, onClose }: CookingModeProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [listOpen, setListOpen] = useState(false)
  const { timers } = useTimers()
  const steps = groupSteps(blocks)

  useEffect(() => {
    dialog.current?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [index, listOpen])

  const go = (to: number) => {
    setListOpen(false)
    setIndex(Math.max(0, Math.min(steps.length - 1, to)))
  }

  // Timers that ran out on a step that is not on screen.
  const elsewhere = steps
    .map((step, number) => ({ number, done: step.some((block) => timers[block.id]?.done) }))
    .filter(({ number, done }) => done && (number !== index || listOpen))

  return (
    <dialog
      ref={dialog}
      aria-label={`Cooking mode: ${title}`}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(index + 1)
        if (event.key === 'ArrowLeft') go(index - 1)
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-cream text-espresso"
    >
      <div className="mx-auto flex h-full max-w-3xl flex-col px-5 sm:px-8">
        <div className="flex items-center justify-between gap-3 py-3">
          <button type="button" aria-pressed={listOpen} className={button} onClick={() => setListOpen(!listOpen)}>
            {listOpen ? 'Back to steps' : 'Shopping list'}
          </button>
          <button type="button" className={button} onClick={onClose}>
            <X aria-hidden="true" className="size-4" /> Close
          </button>
        </div>

        <div className="h-1 overflow-hidden rounded-full bg-beige">
          <div className="h-full rounded-full bg-sage transition-all" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
        </div>

        {elsewhere.map(({ number }) => (
          <button
            key={number}
            type="button"
            role="alert"
            onClick={() => go(number)}
            className="mt-3 rounded-2xl bg-terracotta/10 px-5 py-3 text-left font-semibold text-terracotta-deep"
          >
            The timer for step {number + 1} is done. Show it
          </button>
        ))}

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto py-8">
          {listOpen ? (
            shoppingList
          ) : (
            <>
              <p aria-live="polite" className="mb-5 font-serif text-3xl text-terracotta-deep lining-nums">
                Step {index + 1} of {steps.length}
              </p>
              <div className="space-y-8">
                {steps[index].map((block) => (
                  <Block key={block.id} block={block} large />
                ))}
              </div>
            </>
          )}
        </div>

        <nav aria-label="Steps" className="flex justify-between gap-3 border-t border-line py-4">
          <button type="button" className={button} disabled={index === 0} onClick={() => go(index - 1)}>
            <ArrowLeft aria-hidden="true" className="size-4" /> Previous
          </button>
          {index === steps.length - 1 ? (
            <button type="button" className={button} onClick={onClose}>
              Finish
            </button>
          ) : (
            <button type="button" className={button} onClick={() => go(index + 1)}>
              Next <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          )}
        </nav>
      </div>
    </dialog>
  )
}

import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useText } from '../hooks/useLanguage'
import type { CookingBlock } from '../types/recipe'
import { groupSteps, splitParts } from '../utils/steps'
import { Block } from './CookingBlocks'
import { Confetti } from './Confetti'
import { Wait } from './Wait'

const button =
  'inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-5 font-semibold transition-colors hover:border-sage hover:bg-beige disabled:opacity-30'

interface CookingModeProps {
  title: string
  blocks: CookingBlock[]
  shoppingList: ReactNode
  onClose: () => void
  /** Open straight on the celebration after the last step. */
  finished?: boolean
}

/** One step at a time in large type, with the notes and tips that follow it. */
export function CookingMode({ title, blocks, shoppingList, onClose, finished }: CookingModeProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [listOpen, setListOpen] = useState(false)
  const t = useText()

  const parts = splitParts(blocks)
  const steps = parts.flatMap(({ part, blocks: inPart }) => {
    const steps = groupSteps(inPart)
    // A part with no steps yet still gets its own page.
    if (!steps.length) steps.push([])
    return steps.map((step, number) => ({ part, step, last: number === steps.length - 1 }))
  })
  // The celebration is a page of its own after the last step.
  const pages = [...steps, { part: undefined, step: [], last: false }]
  const [index, setIndex] = useState(finished ? steps.length : 0)
  const page = pages[index]
  const done = index === steps.length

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
    setIndex(Math.max(0, Math.min(pages.length - 1, to)))
  }

  return (
    <dialog
      ref={dialog}
      aria-label={`${t.cookingMode}: ${title}`}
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
            {listOpen ? t.backToSteps : t.shoppingList}
          </button>
          <button type="button" className={button} onClick={onClose}>
            <X aria-hidden="true" className="size-4" /> {t.close}
          </button>
        </div>

        <div
          role="progressbar"
          aria-label={t.progress}
          aria-valuenow={Math.round(((index + 1) / pages.length) * 100)}
          className="h-1 shrink-0 overflow-hidden rounded-full bg-beige"
        >
          <div className="h-full rounded-full bg-sage transition-all" style={{ width: `${((index + 1) / pages.length) * 100}%` }} />
        </div>

        {/* Jump straight to a part, for recipes made over several days. */}
        {parts.some(({ part }) => part?.content.heading) && (
          <div role="group" aria-label={t.parts} className="flex shrink-0 gap-2 overflow-x-auto pt-3">
            {parts.map(({ part }) =>
              part?.content.heading ? (
                <button
                  key={part.id}
                  type="button"
                  aria-pressed={!listOpen && page.part === part}
                  onClick={() => go(pages.findIndex((other) => other.part === part))}
                  className="min-h-10 shrink-0 rounded-full border border-line px-4 text-sm font-semibold aria-pressed:border-espresso aria-pressed:bg-espresso aria-pressed:text-cream"
                >
                  {part.content.heading}
                </button>
              ) : null,
            )}
          </div>
        )}

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto py-8">
          {listOpen ? (
            shoppingList
          ) : done ? (
            <div aria-live="polite" className="page-enter grid min-h-full place-content-center gap-4 text-center">
              <Confetti />
              <p className="font-serif text-7xl text-terracotta-deep italic sm:text-8xl">{t.enjoy}</p>
              <p className="text-xl text-balance">{t.youMade(title)}</p>
            </div>
          ) : (
            <div aria-live="polite" className="space-y-8">
              {page.part?.content.heading && <p className="font-serif text-2xl text-terracotta-deep">{page.part.content.heading}</p>}
              {page.step.map((block) => (
                <Block key={block.id} block={block} large />
              ))}
              {page.last && page.part?.content.text && <Wait text={page.part.content.text} />}
            </div>
          )}
        </div>

        <nav aria-label={t.steps} className="flex justify-between gap-3 border-t border-line py-4">
          <button type="button" className={button} disabled={index === 0} onClick={() => go(index - 1)}>
            <ArrowLeft aria-hidden="true" className="size-4" /> {t.previous}
          </button>
          {index === pages.length - 1 ? (
            <button type="button" className={button} onClick={onClose}>
              {t.finish}
            </button>
          ) : (
            <button type="button" className={button} onClick={() => go(index + 1)}>
              {t.next} <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          )}
        </nav>
      </div>
    </dialog>
  )
}

import { Hourglass } from 'lucide-react'
import { useText } from '../hooks/useLanguage'
import type { Lang } from '../types/recipe'

export function Wait({ text, lang }: { text: string; lang?: Lang }) {
  const t = useText(lang)
  return (
    <p className="flex items-start gap-3 rounded-2xl bg-beige px-5 py-4 font-semibold">
      <Hourglass aria-hidden="true" className="mt-1 size-4 shrink-0" />
      <span>{t.thenWait} {text}</span>
    </p>
  )
}

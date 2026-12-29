import { Hourglass } from 'lucide-react'

export function Wait({ text }: { text: string }) {
  return (
    <p className="flex items-start gap-3 rounded-2xl bg-beige px-5 py-4 font-semibold">
      <Hourglass aria-hidden="true" className="mt-1 size-4 shrink-0" />
      <span>Then wait: {text}</span>
    </p>
  )
}

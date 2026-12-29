import { Sparkle } from 'lucide-react'

/** The little star that marks a step or a note. */
export function Bullet({ className = '' }: { className?: string }) {
  return <Sparkle aria-hidden="true" className={`size-4 shrink-0 fill-terracotta text-terracotta ${className}`} />
}

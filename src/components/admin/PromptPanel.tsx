import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { recipePrompt } from '../../lib/prompt'
import type { Tag } from '../../types/recipe'
import { secondary } from './styles'

export function PromptPanel({ tags }: { tags: Tag[] }) {
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState(false)
  const prompt = recipePrompt(tags)

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Not allowed to copy: show the text, to be copied by hand.
      setOpen(true)
    }
  }

  return (
    <div className="rounded-2xl bg-beige/45 p-5">
      <p className="text-sm">Give this prompt to an AI with your recipe. It will make one file for each language.</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={secondary} onClick={() => void copy()}>
          {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
          {copied ? 'Copied' : 'Copy prompt'}
        </button>
        <button type="button" className="py-2 text-sm underline underline-offset-4" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide the prompt' : 'Read the prompt'}
        </button>
      </div>
      {open && <pre className="mt-3 max-h-72 overflow-auto font-sans text-sm whitespace-pre-wrap select-all">{prompt}</pre>}
    </div>
  )
}

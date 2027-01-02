import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { photoPrompt } from '../../lib/prompt'
import { field, secondary } from './styles'

/** Copies the thumbnail prompt with the dish filled in. Without a title, "[dish]" stays to be replaced by hand. */
export function PhotoPromptButton({ dish }: { dish: string }) {
  const [copied, setCopied] = useState(false)
  // Shown when copying is not allowed, to be copied by hand.
  const [byHand, setByHand] = useState('')

  async function copy() {
    const prompt = photoPrompt(dish.trim() || '[dish]')
    try {
      await navigator.clipboard.writeText(prompt)
      setByHand('')
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setByHand(prompt)
    }
  }

  return (
    <>
      <button type="button" className={secondary} onClick={() => void copy()}>
        {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
        {copied ? 'Copied' : 'Copy photo prompt'}
      </button>
      {byHand && (
        <textarea aria-label="Photo prompt to copy" readOnly rows={6} value={byHand} onFocus={(event) => event.target.select()} className={`${field} text-sm`} />
      )}
    </>
  )
}

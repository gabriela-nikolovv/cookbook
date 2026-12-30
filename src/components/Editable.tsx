import { createContext, useContext, useRef, useState } from 'react'

export type Edit = (id: string, field: string, value: string) => void

/** Set only around the admin's preview. Everywhere else the text is plain. */
export const EditContext = createContext<Edit | null>(null)

interface Props {
  id: string
  field: string
  value: string
  /** Enter starts a new line instead of finishing. */
  multiline?: boolean
  /** Left empty, the old wording comes back. */
  required?: boolean
}

/** Wording that can be tapped and changed where it stands. It is kept on leaving it. */
export function Editable({ id, field, value, multiline, required }: Props) {
  const edit = useContext(EditContext)
  const before = useRef('')
  // The browser rewrites what is inside while typing, so it is drawn afresh afterwards.
  const [round, setRound] = useState(0)
  if (!edit) return value

  return (
    <span
      key={round}
      role="textbox"
      aria-label={`Edit ${field}`}
      aria-multiline={multiline}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      // Inside a shopping list line, a tap would otherwise tick the item.
      onClick={(event) => event.preventDefault()}
      onFocus={(event) => {
        before.current = event.currentTarget.innerText
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.currentTarget.innerText = before.current
        if (event.key === 'Escape' || (event.key === 'Enter' && !multiline)) {
          event.preventDefault()
          event.currentTarget.blur()
        }
      }}
      onBlur={(event) => {
        const typed = event.currentTarget.innerText
        const next = (multiline ? typed : typed.replace(/\n/g, ' ')).trim()
        if (typed !== before.current && (next || !required)) edit(id, field, next)
        setRound((n) => n + 1)
      }}
      className="cursor-text rounded-sm decoration-clone hover:bg-beige focus:bg-beige"
    >
      {value}
    </span>
  )
}

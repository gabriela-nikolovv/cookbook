import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useText } from '../hooks/useLanguage'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
}

/** Keeps typing local and reports it after a short pause, so no letters are lost and fewer queries run. */
export function SearchField({ value, onChange }: SearchFieldProps) {
  const [draft, setDraft] = useState(value)
  const reported = useRef(value)
  const t = useText()

  // Follow changes made elsewhere, such as "Clear all filters".
  useEffect(() => {
    if (value === reported.current) return
    reported.current = value
    setDraft(value)
  }, [value])

  useEffect(() => {
    if (draft === reported.current) return
    const timer = setTimeout(() => {
      reported.current = draft
      onChange(draft)
    }, 250)
    return () => clearTimeout(timer)
  }, [draft, onChange])

  return (
    <label className="flex flex-1 items-center gap-3 rounded-full border border-line bg-beige/45 px-5 py-3 transition-colors focus-within:border-sage md:max-w-2xl">
      <Search aria-hidden="true" className="size-5 shrink-0" strokeWidth={1.5} />
      <span className="sr-only">{t.searchRecipes}</span>
      <input
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={t.searchRecipes}
        className="w-full bg-transparent text-lg outline-none placeholder:text-muted"
      />
    </label>
  )
}

import { useSyncExternalStore } from 'react'
import { text } from '../lib/text'
import type { Lang } from '../types/recipe'

const KEY = 'cookbook-lang'
const listeners = new Set<() => void>()

/** The visitor's earlier choice; otherwise Bulgarian on a device set to Bulgarian. */
function initial(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'bg') return saved
  } catch {
    // Storage can be blocked; the choice then lasts until the page is closed.
  }
  return navigator.language.toLowerCase().startsWith('bg') ? 'bg' : 'en'
}

let current = initial()
document.documentElement.lang = current

export function setLanguage(lang: Lang) {
  current = lang
  document.documentElement.lang = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    // See above.
  }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export const useLanguage = () => useSyncExternalStore(subscribe, () => current)

/** The wording in the chosen language, or in `lang` for a preview of the other one. */
export function useText(lang?: Lang) {
  const chosen = useLanguage()
  return text[lang ?? chosen]
}

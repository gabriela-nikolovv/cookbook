import { setLanguage, useLanguage, useText } from '../hooks/useLanguage'

export function LanguageButton() {
  const lang = useLanguage()
  const t = useText()
  const other = lang === 'en' ? 'bg' : 'en'
  return (
    <button
      type="button"
      lang={other}
      aria-label={t.switchLabel}
      onClick={() => setLanguage(other)}
      className="min-h-9 min-w-9 rounded-full border border-espresso/40 px-2 text-sm font-semibold transition-colors hover:border-espresso"
    >
      {t.switchTo}
    </button>
  )
}

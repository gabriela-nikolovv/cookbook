import { setLanguage, useLanguage, useText } from '../hooks/useLanguage'

/** EN and БГ with a knob that slides to the chosen one. */
export function LanguageButton() {
  const lang = useLanguage()
  const t = useText()
  const other = lang === 'en' ? 'bg' : 'en'
  const name = (value: string) => `transition-colors ${lang === value ? 'text-espresso' : 'text-muted'}`

  return (
    <button
      type="button"
      lang={other}
      aria-label={t.switchLabel}
      onClick={() => setLanguage(other)}
      className="flex min-h-10 items-center gap-1 text-xs font-semibold sm:gap-2 sm:text-sm"
    >
      <span className={name('en')}>EN</span>
      <span aria-hidden="true" className="relative h-5 w-9 rounded-full border border-espresso/40 bg-beige/70">
        <span
          className={`absolute top-0.5 left-0.5 size-3.5 rounded-full bg-terracotta-deep transition-transform duration-300 ease-out ${lang === 'bg' ? 'translate-x-4' : ''}`}
        />
      </span>
      <span className={name('bg')}>БГ</span>
    </button>
  )
}

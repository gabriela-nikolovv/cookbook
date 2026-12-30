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
      className="flex min-h-10 items-center gap-1 text-[0.7rem] font-semibold sm:gap-1.5 sm:text-xs"
    >
      <span className={name('en')}>EN</span>
      <span aria-hidden="true" className="relative h-3.5 w-6 rounded-full border border-espresso/25 bg-white/40">
        <span
          className={`absolute top-px left-px size-2.5 rounded-full border border-espresso/30 bg-cream transition-transform duration-300 ease-out ${lang === 'bg' ? 'translate-x-2.5' : ''}`}
        />
      </span>
      <span className={name('bg')}>БГ</span>
    </button>
  )
}

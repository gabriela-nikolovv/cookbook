import { Link } from 'react-router-dom'
import { useText } from '../hooks/useLanguage'
import { heroPhotos, site } from '../lib/site'

const choice =
  'flex flex-1 items-center py-4 [text-shadow:0_0_6px_var(--color-cream),0_0_14px_var(--color-cream)] font-semibold tracking-[0.16em] uppercase transition-colors hover:text-terracotta-deep sm:text-2xl sm:tracking-[0.18em]'

export function LandingPage() {
  const t = useText()

  return (
    <div className="hero">
      <title>{`${site.name} ${site.tagline}`}</title>

      {/* Sized like the photo itself, so the title keeps its place in the kitchen on every screen. */}
      <div className="hero-stage">
        <picture>
          {/* Keep this condition in step with .hero in index.css. */}
          <source media="(max-aspect-ratio: 3/4)" srcSet={heroPhotos.phone} sizes="max(100vw, 57vh)" />
          <img
            src={heroPhotos.fallback}
            srcSet={heroPhotos.wide}
            sizes="max(100vw, 178vh)"
            alt={t.heroAlt}
            fetchPriority="high"
            className="size-full bg-beige object-cover"
          />
        </picture>
        <h1 className="hero-title">
          <span className="hero-name block font-script font-normal">{site.name}</span>{' '}
          <span className="block -mt-[0.35em] text-[0.38em] leading-tight italic">{site.tagline}</span>
        </h1>
      </div>

      <nav aria-label={t.categories} className="hero-choices">
        {/* The band is exactly as tall as the divider. */}
        <div aria-hidden="true" className="blur-band absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 sm:h-10" />
        <div className="relative flex items-center">
          <Link to="/recipes?category=savory" className={`${choice} justify-end pr-5 sm:pr-10`}>
            {t.savory}
          </Link>
          <span aria-hidden="true" className="h-8 w-px bg-espresso sm:h-10" />
          <Link to="/recipes?category=sweet" className={`${choice} pl-5 sm:pl-10`}>
            {t.sweet}
          </Link>
        </div>
      </nav>
    </div>
  )
}

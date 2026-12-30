import { Plus } from 'lucide-react'
import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Glitter } from '../components/Glitter'
import { LanguageButton } from '../components/LanguageButton'
import { useText } from '../hooks/useLanguage'
import { site } from '../lib/site'

const navLink = 'border-b border-transparent py-1.5 transition-colors hover:border-espresso aria-[current=page]:border-espresso'

export function PublicLayout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const t = useText()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className={`flex flex-col ${isHome ? 'h-svh overflow-hidden' : 'min-h-svh'}`}>
      <header className={`inset-x-0 top-0 z-20 backdrop-blur-[6px] ${isHome ? 'fixed' : 'sticky'}`}>
        <div className="page flex h-14 items-center justify-between sm:h-16">
          {/* The landing page shows the name as its title. */}
          {isHome ? (
            <LanguageButton />
          ) : (
            <Link to="/" className="font-script text-3xl leading-none whitespace-nowrap sm:text-4xl">
              {site.name}
            </Link>
          )}
          <nav aria-label={t.mainNav} className="flex items-center gap-3.5 text-sm font-medium sm:gap-8 sm:text-base">
            {/* No room on the narrowest phones, where the name leads home. */}
            <NavLink to="/" end className={`${navLink} ${isHome ? '' : 'max-[22.5rem]:hidden'}`}>
              {t.home}
            </NavLink>
            <NavLink to="/recipes" className={navLink}>
              <span className="sm:hidden">{t.recipes}</span>
              <span className="hidden sm:inline">{t.exploreRecipes}</span>
            </NavLink>
            {!isHome && <LanguageButton />}
            <NavLink to="/admin/recipes/new" className="-mr-2 grid size-10 place-items-center hover:text-terracotta-deep">
              <Plus aria-hidden="true" className="size-6" strokeWidth={1.5} />
              <span className="sr-only">{t.addRecipe}</span>
            </NavLink>
          </nav>
        </div>
      </header>
      <main key={pathname} className="page-enter flex flex-1 flex-col">
        <Outlet />
      </main>
      <Glitter />
    </div>
  )
}

import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Message } from '../components/Message'
import { useText } from '../hooks/useLanguage'
import { useSession } from '../hooks/useSession'

const link = 'border-b border-transparent py-2 hover:border-espresso aria-[current=page]:border-terracotta'

/** Sends visitors to the PIN screen. The real protection is in the database rules. */
export function AdminLayout() {
  const signedIn = useSession()
  const { pathname } = useLocation()
  const t = useText()

  if (signedIn === undefined) return <Message title={t.loading} />
  if (!signedIn) return <Navigate to="/admin/login" replace state={{ from: pathname }} />

  return (
    <div lang="en" className="page max-w-6xl pb-24">
      <nav aria-label="Admin" className="flex gap-6 border-b border-line pt-2 text-sm font-semibold">
        <NavLink to="/admin" end className={link}>
          My recipes
        </NavLink>
        <NavLink to="/admin/recipes/new" className={link}>
          New recipe
        </NavLink>
      </nav>
      <Outlet />
    </div>
  )
}

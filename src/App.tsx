import { createHashRouter, RouterProvider } from 'react-router-dom'
import { PublicLayout } from './layouts/PublicLayout'
import { LandingPage } from './pages/LandingPage'
import { LibraryPage } from './pages/LibraryPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RecipePage } from './pages/RecipePage'

// The admin screens are only downloaded when they are opened.
const pin = async () => ({ Component: (await import('./pages/admin/PinPage')).PinPage })
const admin = async () => ({ Component: (await import('./layouts/AdminLayout')).AdminLayout })
const list = async () => ({ Component: (await import('./pages/admin/AdminPage')).AdminPage })
const choose = async () => ({ Component: (await import('./pages/admin/NewRecipePage')).NewRecipePage })
const form = async () => ({ Component: (await import('./pages/admin/RecipeFormPage')).RecipeFormPage })

const router = createHashRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'recipes', element: <LibraryPage /> },
      { path: 'recipes/:slug', element: <RecipePage /> },
      { path: 'admin/login', lazy: pin },
      {
        lazy: admin,
        children: [
          { path: 'admin', lazy: list },
          { path: 'admin/recipes/new', lazy: choose },
          { path: 'admin/recipes/new/:how', lazy: form },
          { path: 'admin/recipes/:id/edit', lazy: form },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}

import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom'
import { LibraryFilters } from '../components/LibraryFilters'
import { Message } from '../components/Message'
import { RecipeCard } from '../components/RecipeCard'
import { useAsync } from '../hooks/useAsync'
import { site } from '../lib/site'
import { listRecipes, listTags } from '../services/recipes'
import type { RecipeFilters } from '../types/recipe'
import { libraryPlace } from '../utils/libraryPlace'

function readFilters(params: URLSearchParams): RecipeFilters {
  const category = params.get('category')
  return {
    search: params.get('q') ?? '',
    category: category === 'sweet' || category === 'savory' ? category : null,
    tags: [...new Set(params.getAll('tag'))],
  }
}

function writeFilters({ search, category, tags }: RecipeFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (search) params.set('q', search)
  if (category) params.set('category', category)
  tags.forEach((tag) => params.append('tag', tag))
  return params
}

export function LibraryPage() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const recipes = useAsync(() => listRecipes(filters), params.toString())
  const tags = useAsync(listTags, 'tags')

  // Coming back from a recipe, by its "All recipes" link or the Back button, returns to the same spot.
  const { search, state } = useLocation()
  const returning = useNavigationType() === 'POP' || Boolean((state as { returning?: boolean } | null)?.returning)
  const restore = useRef(returning && search === libraryPlace.search ? libraryPlace.scrollY : 0)
  const ready = Boolean(recipes.data && tags.data)

  // The page only has its full height once the recipes and tags are in.
  useLayoutEffect(() => {
    if (!ready || !restore.current) return
    window.scrollTo({ top: restore.current, behavior: 'instant' })
    restore.current = 0
  }, [ready])

  const hasFilters = Boolean(filters.search || filters.category || filters.tags.length)
  const update = (next: Partial<RecipeFilters>) => setParams(writeFilters({ ...filters, ...next }), { replace: true })
  const clear = (
    <button
      type="button"
      onClick={() => setParams({}, { replace: true })}
      className="py-2 text-espresso underline underline-offset-4 hover:text-terracotta-deep"
    >
      Clear all filters
    </button>
  )

  return (
    <div className="page pt-8 pb-24 sm:pt-14">
      <title>{`Recipes | ${site.name}`}</title>
      <h1 className="mb-8 text-6xl leading-none tracking-tight sm:mb-12 sm:text-8xl">Recipes</h1>

      <LibraryFilters filters={filters} tags={tags.data ?? []} onChange={update} />

      <div className="mt-8 mb-6 flex min-h-10 items-center justify-between border-t border-line pt-4 text-sm text-muted">
        <p aria-live="polite">
          {recipes.data && `${recipes.data.length} ${recipes.data.length === 1 ? 'recipe' : 'recipes'}`}
        </p>
        {hasFilters && clear}
      </div>

      {recipes.failed ? (
        <Message title="The recipes could not be loaded">Check your connection and refresh the page.</Message>
      ) : !recipes.data ? (
        <Message title="Loading recipes" />
      ) : recipes.data.length === 0 ? (
        hasFilters ? (
          <Message title="No recipes match">Try removing a tag or searching for something else.</Message>
        ) : (
          <Message title="No recipes yet" />
        )
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-14 lg:grid-cols-3 xl:grid-cols-4">
          {recipes.data.map((recipe) => (
            <li key={recipe.id}>
              <RecipeCard recipe={recipe} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

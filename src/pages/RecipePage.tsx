import { ArrowLeft, ChefHat } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CookingBlocks } from '../components/CookingBlocks'
import { CookingMode } from '../components/CookingMode'
import { Message } from '../components/Message'
import { Photo } from '../components/Photo'
import { PhotoViewer } from '../components/PhotoViewer'
import { RecipeNotes } from '../components/RecipeNotes'
import { ShoppingList } from '../components/ShoppingList'
import { useAsync } from '../hooks/useAsync'
import { useSession } from '../hooks/useSession'
import { site } from '../lib/site'
import { getRecipeBySlug, imageUrl } from '../services/recipes'
import type { Recipe } from '../types/recipe'
import { categoryLabel } from '../utils/format'
import { libraryPlace } from '../utils/libraryPlace'

function RecipeView({ recipe }: { recipe: Recipe }) {
  const { ingredients, cooking_blocks: blocks } = recipe
  const [checked, setChecked] = useState<string[]>([])
  const [cooking, setCooking] = useState<'start' | 'end' | null>(null)
  const [viewing, setViewing] = useState(false)
  const cover = imageUrl(recipe.cover_image_path)
  const toggle = (id: string) =>
    setChecked((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))
  const shoppingList = <ShoppingList ingredients={ingredients} checked={checked} onToggle={toggle} />
  const notes = recipe.notes && <RecipeNotes text={recipe.notes} />

  return (
    <article>
      <title>{`${recipe.title} | ${site.name}`}</title>

      <header className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-14">
        {/* Without a photo there is only the drawn plate, and nothing to enlarge. */}
        <button
          type="button"
          disabled={!cover}
          onClick={() => setViewing(true)}
          className="block w-full cursor-zoom-in! rounded-3xl disabled:cursor-auto!"
        >
          <Photo src={cover} alt={recipe.title} priority className="aspect-4/3 max-h-[80svh] w-full rounded-3xl" />
          {cover && <span className="sr-only">View the photo full screen</span>}
        </button>
        <div>
          <h1 className="text-5xl leading-[0.95] tracking-tight sm:text-7xl xl:text-8xl">{recipe.title}</h1>
          {recipe.description && <p className="mt-5 max-w-lg text-lg leading-relaxed">{recipe.description}</p>}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-terracotta-deep">
            <li>
              <Link to={`/recipes?category=${recipe.category}`} className="inline-block py-1 underline-offset-4 hover:underline">
                {categoryLabel[recipe.category]}
              </Link>
            </li>
            {recipe.tags.map((tag) => (
              <li key={tag.id}>
                <Link to={`/recipes?tag=${tag.slug}`} className="inline-block py-1 underline-offset-4 hover:underline">
                  {tag.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className="mt-16 grid gap-16 lg:mt-24 lg:grid-cols-[4fr_8fr] lg:gap-20">
        {(ingredients.length > 0 || notes) && (
          <div className="space-y-14 lg:sticky lg:top-8 lg:self-start">
            {ingredients.length > 0 && (
              <section aria-labelledby="shopping-list">
                <h2 id="shopping-list" className="mb-6 text-4xl sm:text-5xl">
                  Shopping List
                </h2>
                {shoppingList}
              </section>
            )}
            {notes && (
              <section aria-labelledby="notes">
                <h2 id="notes" className="mb-6 text-4xl sm:text-5xl">
                  Notes
                </h2>
                {notes}
              </section>
            )}
          </div>
        )}
        {blocks.length > 0 && (
          <section aria-labelledby="cooking">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h2 id="cooking" className="text-4xl sm:text-5xl">
                Cooking
              </h2>
              <button
                type="button"
                onClick={() => setCooking('start')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-6 font-semibold text-cream transition-colors hover:bg-terracotta-deep"
              >
                <ChefHat aria-hidden="true" className="size-4" /> Cooking mode
              </button>
            </div>
            <CookingBlocks blocks={blocks} />
            <button
              type="button"
              onClick={() => setCooking('end')}
              className="mt-14 block py-2 font-serif text-5xl text-terracotta-deep italic underline-offset-8 hover:underline"
            >
              Enjoy!
            </button>
          </section>
        )}
      </div>
      {viewing && cover && <PhotoViewer src={cover} alt={recipe.title} onClose={() => setViewing(false)} />}
      {cooking && (
        <CookingMode
          title={recipe.title}
          blocks={blocks}
          shoppingList={
            <div className="space-y-8">
              {ingredients.length > 0 ? shoppingList : <p>No ingredients listed.</p>}
              {notes}
            </div>
          }
          onClose={() => setCooking(null)}
          finished={cooking === 'end'}
        />
      )}
    </article>
  )
}

export function RecipePage() {
  const { slug = '' } = useParams()
  const signedIn = useSession()
  const saved = (useLocation().state as { saved?: string } | null)?.saved
  const { data: recipe, loading, failed } = useAsync(() => getRecipeBySlug(slug), slug)

  return (
    <div className="page pt-2 pb-24">
      <Link
        to={`/recipes${libraryPlace.search}`}
        state={{ returning: true }}
        className="mb-5 inline-flex items-center gap-2 py-2 hover:text-terracotta-deep"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> All recipes
      </Link>
      {signedIn && recipe && (
        <div role="status" className="mb-6 flex flex-wrap items-center gap-x-4 border-y border-line py-2 text-sm">
          <span className="font-semibold">
            {saved ?? (recipe.status === 'draft' ? 'Draft: only you can see this.' : 'Published.')}
          </span>
          <Link to={`/admin/recipes/${recipe.id}/edit`} className="ml-auto py-2 underline underline-offset-4">
            Edit recipe
          </Link>
        </div>
      )}
      {loading ? (
        <Message title="Loading recipe" />
      ) : failed ? (
        <Message title="The recipe could not be loaded">Check your connection and refresh the page.</Message>
      ) : recipe ? (
        <RecipeView key={recipe.id} recipe={recipe} />
      ) : (
        <Message title="Recipe not found">It may have been removed or unpublished.</Message>
      )}
    </div>
  )
}

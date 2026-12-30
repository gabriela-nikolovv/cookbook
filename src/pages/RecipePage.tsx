import { ArrowLeft, ChefHat } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CookingBlocks } from '../components/CookingBlocks'
import { CookingMode } from '../components/CookingMode'
import { Message } from '../components/Message'
import { Photo } from '../components/Photo'
import { PhotoArrows } from '../components/PhotoArrows'
import { PhotoViewer } from '../components/PhotoViewer'
import { RecipeNotes } from '../components/RecipeNotes'
import { ShoppingList } from '../components/ShoppingList'
import { useAsync } from '../hooks/useAsync'
import { useFitsScreen } from '../hooks/useFitsScreen'
import { useLanguage, useText } from '../hooks/useLanguage'
import { useSession } from '../hooks/useSession'
import { useSwipe } from '../hooks/useSwipe'
import { getRecipeBySlug, imageUrl } from '../services/recipes'
import type { Lang, Recipe } from '../types/recipe'
import { libraryPlace } from '../utils/libraryPlace'
import { inLanguage, tagName, titleIn } from '../utils/localize'

function RecipeView({ recipe, lang }: { recipe: Recipe; lang: Lang }) {
  const t = useText()
  const { title, description, notes: noteText, ingredients, blocks } = inLanguage(recipe, lang)
  const [checked, setChecked] = useState<string[]>([])
  const [cooking, setCooking] = useState<'start' | 'end' | null>(null)
  const [viewing, setViewing] = useState(false)
  // The list stays in view while cooking only if all of it fits below the menu (5rem).
  const [column, fits] = useFitsScreen(80)
  // The cover first, then the extra photos. Without a cover there are none to show.
  const photos = recipe.cover_image_path ? [recipe.cover_image_path, ...(recipe.gallery ?? [])] : []
  const [shown, setShown] = useState(0)
  const step = (by: 1 | -1) => setShown((index) => (index + by + photos.length) % photos.length)
  const many = photos.length > 1 ? step : undefined
  const swipe = useSwipe((by) => many?.(by))
  const photo = imageUrl(photos[shown])
  const toggle = (id: string) =>
    setChecked((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))
  const shoppingList = <ShoppingList ingredients={ingredients} checked={checked} onToggle={toggle} />
  const notes = noteText && <RecipeNotes text={noteText} />

  return (
    <article>
      <title>{`${title} | ${t.tabName}`}</title>

      <header className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-14">
        {/* Without a photo there is only the drawn plate, and nothing to enlarge. */}
        <div className="relative touch-pan-y" {...swipe}>
          <button
            type="button"
            disabled={!photo}
            onClick={() => setViewing(true)}
            className="block w-full cursor-zoom-in! rounded-3xl disabled:cursor-auto!"
          >
            <Photo src={photo} alt={title} priority className="aspect-4/3 max-h-[80svh] w-full rounded-3xl" />
            {photo && <span className="sr-only">{t.viewPhoto}</span>}
          </button>
          {many && <PhotoArrows onStep={many} />}
        </div>
        <div>
          <h1 className="text-5xl leading-[0.95] tracking-tight sm:text-7xl xl:text-8xl">{title}</h1>
          {description && <p className="mt-5 max-w-lg text-lg leading-relaxed">{description}</p>}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-terracotta-deep">
            <li>
              <Link to={`/recipes?category=${recipe.category}`} className="inline-block py-1 underline-offset-4 hover:underline">
                {t[recipe.category]}
              </Link>
            </li>
            {recipe.tags.filter((tag) => tagName(tag, lang)).map((tag) => (
              <li key={tag.id}>
                <Link to={`/recipes?tag=${tag.slug}`} className="inline-block py-1 underline-offset-4 hover:underline">
                  {tagName(tag, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className="mt-16 grid gap-16 lg:mt-24 lg:grid-cols-[4fr_8fr] lg:gap-20">
        {(ingredients.length > 0 || notes) && (
          <div ref={column} className={`space-y-14 lg:self-start ${fits ? 'lg:sticky lg:top-20' : ''}`}>
            {ingredients.length > 0 && (
              <section aria-labelledby="shopping-list">
                <h2 id="shopping-list" className="mb-6 text-4xl sm:text-5xl">
                  {t.shoppingList}
                </h2>
                {shoppingList}
              </section>
            )}
            {notes && (
              <section aria-labelledby="notes">
                <h2 id="notes" className="mb-6 text-4xl sm:text-5xl">
                  {t.notes}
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
                {t.cooking}
              </h2>
              <button
                type="button"
                onClick={() => setCooking('start')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-6 font-semibold text-cream transition-colors hover:bg-terracotta-deep"
              >
                <ChefHat aria-hidden="true" className="size-4" /> {t.cookingMode}
              </button>
            </div>
            <CookingBlocks blocks={blocks} />
            <button
              type="button"
              onClick={() => setCooking('end')}
              className="mt-14 block py-2 font-serif text-5xl text-terracotta-deep italic underline-offset-8 hover:underline"
            >
              {t.enjoy}
            </button>
          </section>
        )}
      </div>
      {viewing && photo && <PhotoViewer src={photo} alt={title} onStep={many} onClose={() => setViewing(false)} />}
      {cooking && (
        <CookingMode
          title={title}
          blocks={blocks}
          shoppingList={
            <div className="space-y-8">
              {ingredients.length > 0 ? shoppingList : <p>{t.noIngredients}</p>}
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
  const lang = useLanguage()
  const t = useText()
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
        <ArrowLeft aria-hidden="true" className="size-4" /> {t.allRecipes}
      </Link>
      {signedIn && recipe && (
        <div role="status" lang="en" className="mb-6 flex flex-wrap items-center gap-x-4 border-y border-line py-2 text-sm">
          <span className="font-semibold">
            {saved ?? (recipe.status === 'draft' ? 'Draft: only you can see this.' : 'Published.')}
          </span>
          <Link to={`/admin/recipes/${recipe.id}/edit`} className="ml-auto py-2 underline underline-offset-4">
            Edit recipe
          </Link>
        </div>
      )}
      {loading ? (
        <Message title={t.loadingRecipe} />
      ) : failed ? (
        <Message title={t.recipeFailed}>{t.checkConnection}</Message>
      ) : recipe && titleIn(recipe, lang) ? (
        // Ticked products belong to one language, so switching starts afresh.
        <RecipeView key={`${recipe.id}-${lang}`} recipe={recipe} lang={lang} />
      ) : recipe ? (
        <>
          <Photo src={imageUrl(recipe.cover_image_path)} alt="" priority className="mx-auto aspect-4/3 w-full max-w-2xl rounded-3xl" />
          <Message title={t.comingSoon}>{t.comingSoonHint}</Message>
        </>
      ) : (
        <Message title={t.recipeMissing}>{t.recipeMissingHint}</Message>
      )}
    </div>
  )
}

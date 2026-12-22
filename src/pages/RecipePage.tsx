import { ArrowLeft, ChefHat } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CookingBlocks } from '../components/CookingBlocks'
import { CookingMode } from '../components/CookingMode'
import { Message } from '../components/Message'
import { Photo } from '../components/Photo'
import { ShoppingList } from '../components/ShoppingList'
import { useAsync } from '../hooks/useAsync'
import { useSession } from '../hooks/useSession'
import { TimersProvider } from '../hooks/useTimers'
import { site } from '../lib/site'
import { getRecipeBySlug, imageUrl } from '../services/recipes'
import type { Recipe } from '../types/recipe'
import { categoryLabel, formatMinutes } from '../utils/format'

function recipeFacts(recipe: Recipe): [label: string, value: string][] {
  const { preparation_time: prep, cooking_time: cook, servings, difficulty } = recipe
  const facts: [string, string | null][] = [
    ['Preparation', prep ? formatMinutes(prep) : null],
    ['Cooking', cook ? formatMinutes(cook) : null],
    ['Total', prep && cook ? formatMinutes(prep + cook) : null],
    ['Servings', servings ? String(servings) : null],
    ['Difficulty', difficulty],
  ]
  return facts.filter((fact): fact is [string, string] => Boolean(fact[1]))
}

function RecipeView({ recipe }: { recipe: Recipe }) {
  const facts = recipeFacts(recipe)
  const { ingredients, cooking_blocks: blocks } = recipe
  const [checked, setChecked] = useState<string[]>([])
  const [cooking, setCooking] = useState(false)
  const toggle = (id: string) =>
    setChecked((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))
  const shoppingList = <ShoppingList ingredients={ingredients} checked={checked} onToggle={toggle} />

  return (
    <article>
      <title>{`${recipe.title} | ${site.name}`}</title>

      <header className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-14">
        <Photo
          src={imageUrl(recipe.cover_image_path)}
          alt={recipe.title}
          priority
          className="aspect-4/3 max-h-[80svh] w-full rounded-3xl"
        />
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
          {facts.length > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5 border-t border-line pt-6">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="font-serif text-2xl font-medium lining-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      <div className="mt-16 grid gap-16 lg:mt-24 lg:grid-cols-[4fr_8fr] lg:gap-20">
        {ingredients.length > 0 && (
          <section aria-labelledby="shopping-list" className="lg:sticky lg:top-8 lg:self-start">
            <h2 id="shopping-list" className="mb-6 text-4xl sm:text-5xl">
              Shopping List
            </h2>
            {shoppingList}
          </section>
        )}
        {blocks.length > 0 && (
          <section aria-labelledby="cooking">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h2 id="cooking" className="text-4xl sm:text-5xl">
                Cooking
              </h2>
              <button
                type="button"
                onClick={() => setCooking(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-espresso px-6 font-semibold text-cream transition-colors hover:bg-terracotta-deep"
              >
                <ChefHat aria-hidden="true" className="size-4" /> Cooking mode
              </button>
            </div>
            <CookingBlocks blocks={blocks} />
          </section>
        )}
      </div>
      {cooking && (
        <CookingMode
          title={recipe.title}
          blocks={blocks}
          shoppingList={ingredients.length > 0 ? shoppingList : <p>No ingredients listed.</p>}
          onClose={() => setCooking(false)}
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
      <Link to="/recipes" className="mb-5 inline-flex items-center gap-2 py-2 hover:text-terracotta-deep">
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
        <TimersProvider key={recipe.id}>
          <RecipeView recipe={recipe} />
        </TimersProvider>
      ) : (
        <Message title="Recipe not found">It may have been removed or unpublished.</Message>
      )}
    </div>
  )
}

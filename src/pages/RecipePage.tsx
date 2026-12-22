import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { CookingBlocks } from '../components/CookingBlocks'
import { Message } from '../components/Message'
import { Photo } from '../components/Photo'
import { ShoppingList } from '../components/ShoppingList'
import { useAsync } from '../hooks/useAsync'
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

  return (
    <article>
      <title>{`${recipe.title} | ${site.name}`}</title>

      <header className="grid gap-8 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-14">
        <Photo
          src={imageUrl(recipe.cover_image_path)}
          alt={recipe.title}
          priority
          className="aspect-4/3 max-h-[80svh] w-full"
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
            <ShoppingList ingredients={ingredients} />
          </section>
        )}
        {blocks.length > 0 && (
          <section aria-labelledby="cooking">
            <h2 id="cooking" className="mb-8 text-4xl sm:text-5xl">
              Cooking
            </h2>
            <CookingBlocks blocks={blocks} />
          </section>
        )}
      </div>
    </article>
  )
}

export function RecipePage() {
  const { slug = '' } = useParams()
  const { data: recipe, loading, failed } = useAsync(() => getRecipeBySlug(slug), slug)

  return (
    <div className="page pt-2 pb-24">
      <Link to="/recipes" className="mb-5 inline-flex items-center gap-2 py-2 hover:text-terracotta-deep">
        <ArrowLeft aria-hidden="true" className="size-4" /> All recipes
      </Link>
      {loading ? (
        <Message title="Loading recipe" />
      ) : failed ? (
        <Message title="The recipe could not be loaded">Check your connection and refresh the page.</Message>
      ) : recipe ? (
        <RecipeView recipe={recipe} />
      ) : (
        <Message title="Recipe not found">It may have been removed or unpublished.</Message>
      )}
    </div>
  )
}

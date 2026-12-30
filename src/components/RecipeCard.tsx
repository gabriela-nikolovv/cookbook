import { Link, useLocation } from 'react-router-dom'
import { imageUrl } from '../services/recipes'
import type { RecipeSummary } from '../types/recipe'
import { libraryPlace } from '../utils/libraryPlace'
import { Photo } from './Photo'

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const { search } = useLocation()

  return (
    <Link
      to={`/recipes/${recipe.slug}`}
      onClick={() => Object.assign(libraryPlace, { search, scrollY: window.scrollY })}
      aria-label={recipe.title ? undefined : 'Untitled recipe'}
      className="group block"
    >
      <div className="aspect-4/5 overflow-hidden rounded-2xl">
        <Photo
          src={imageUrl(recipe.cover_image_path)}
          alt=""
          className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      {recipe.title && (
        <h2 className="mt-4 text-2xl leading-tight transition-colors group-hover:text-terracotta-deep sm:text-[1.75rem]">
          {recipe.title}
        </h2>
      )}
      {recipe.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{recipe.description}</p>}
    </Link>
  )
}

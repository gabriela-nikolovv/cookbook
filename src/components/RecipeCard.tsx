import { Link } from 'react-router-dom'
import { imageUrl } from '../services/recipes'
import type { RecipeSummary } from '../types/recipe'
import { categoryLabel } from '../utils/format'
import { Photo } from './Photo'

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const labels = [categoryLabel[recipe.category], ...recipe.tags.slice(0, 2).map((tag) => tag.name)]

  return (
    <Link to={`/recipes/${recipe.slug}`} className="group block">
      <div className="aspect-4/5 overflow-hidden rounded-2xl">
        <Photo
          src={imageUrl(recipe.cover_image_path)}
          alt=""
          className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <h2 className="mt-4 text-2xl leading-tight transition-colors group-hover:text-terracotta-deep sm:text-[1.75rem]">
        {recipe.title}
      </h2>
      <p className="mt-1.5 text-sm text-muted">{labels.join(', ')}</p>
    </Link>
  )
}

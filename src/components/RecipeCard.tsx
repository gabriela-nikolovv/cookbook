import { Link, useLocation } from 'react-router-dom'
import { useLanguage, useText } from '../hooks/useLanguage'
import { useSession } from '../hooks/useSession'
import { imageUrl } from '../services/recipes'
import type { RecipeSummary } from '../types/recipe'
import { libraryPlace } from '../utils/libraryPlace'
import { descriptionIn, titleIn } from '../utils/localize'
import { Photo } from './Photo'

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const { search } = useLocation()
  const lang = useLanguage()
  const t = useText()
  const signedIn = useSession()
  const title = titleIn(recipe, lang)
  const description = title && descriptionIn(recipe, lang)

  const card = (
    <>
      <div className="aspect-4/5 overflow-hidden rounded-2xl">
        <Photo
          src={imageUrl(recipe.cover_image_path)}
          alt=""
          className="size-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <h2 className={`mt-4 text-2xl leading-tight transition-colors sm:text-[1.75rem] ${title ? 'group-hover:text-terracotta-deep' : 'text-muted italic'}`}>
        {title || t.comingSoon}
      </h2>
      {description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{description}</p>}
    </>
  )

  // Not written in this language yet. Only the admin can open it, to add the missing version.
  if (!title) {
    return signedIn ? (
      <Link to={`/admin/recipes/${recipe.id}/edit`} className="block">
        {card}
      </Link>
    ) : (
      <div>{card}</div>
    )
  }

  return (
    <Link
      to={`/recipes/${recipe.slug}`}
      onClick={() => Object.assign(libraryPlace, { search, scrollY: window.scrollY })}
      className="group block"
    >
      {card}
    </Link>
  )
}

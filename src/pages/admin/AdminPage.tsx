import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { field, icon, secondary } from '../../components/admin/styles'
import { useAsync } from '../../hooks/useAsync'
import { site } from '../../lib/site'
import { deleteRecipe, deleteTag, renameTag } from '../../services/admin'
import { signOut } from '../../services/auth'
import { listAllRecipes, listTags } from '../../services/recipes'
import type { Tag } from '../../types/recipe'
import { categoryLabel } from '../../utils/format'

function TagRow({ tag, onDone, run }: { tag: Tag; onDone: () => void; run: (task: () => Promise<void>) => void }) {
  const [name, setName] = useState(tag.name)
  const [nameBg, setNameBg] = useState(tag.name_bg ?? '')
  const changed = name.trim() !== '' && (name.trim() !== tag.name || nameBg.trim() !== (tag.name_bg ?? ''))

  return (
    <li>
      <form
        className="flex flex-wrap gap-2 py-1.5 sm:flex-nowrap"
        onSubmit={(event) => {
          event.preventDefault()
          if (changed) run(async () => (await renameTag(tag.id, name, nameBg), onDone()))
        }}
      >
        <input aria-label={`Name of tag ${tag.name}`} value={name} onChange={(e) => setName(e.target.value)} className={field} />
        <input
          lang="bg"
          aria-label={`Bulgarian name of tag ${tag.name}`}
          placeholder="In Bulgarian"
          value={nameBg}
          onChange={(e) => setNameBg(e.target.value)}
          className={field}
        />
        <button type="submit" className={secondary} disabled={!changed}>
          Save
        </button>
        <button
          type="button"
          className={icon}
          onClick={() => {
            if (window.confirm(`Delete the tag "${tag.name}"? Recipes are kept.`))
              run(async () => (await deleteTag(tag.id), onDone()))
          }}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          <span className="sr-only">Delete tag {tag.name}</span>
        </button>
      </form>
    </li>
  )
}

export function AdminPage() {
  const [version, setVersion] = useState(0)
  const recipes = useAsync(listAllRecipes, `recipes-${version}`)
  const tags = useAsync(listTags, `tags-${version}`)
  const [error, setError] = useState('')
  const reload = () => setVersion((current) => current + 1)
  const run = (task: () => Promise<void>) => {
    setError('')
    task().catch((problem: Error) => setError(problem.message))
  }

  return (
    <div className="mx-auto max-w-4xl pt-8">
      <title>{`My recipes | ${site.name}`}</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-5xl">My recipes</h1>
        <button type="button" className={secondary} onClick={() => void signOut()}>
          Log out
        </button>
      </div>
      {error && <p role="alert" className="mt-4 text-terracotta-deep">{error}</p>}
      {(recipes.failed || tags.failed) && <p role="alert" className="mt-4 text-terracotta-deep">Could not load. Refresh the page.</p>}
      {recipes.data?.length === 0 && <p className="mt-6 text-muted">No recipes yet. Add your first one with "New recipe".</p>}

      <ul className="mt-6">
        {recipes.data?.map((recipe) => {
          const title = recipe.title ?? recipe.title_bg
          const missing = !recipe.title ? ', no English yet' : !recipe.title_bg ? ', no Bulgarian yet' : ''
          return (
          <li key={recipe.id} className="flex items-center gap-3 border-b border-line py-3">
            <Link to={`/recipes/${recipe.slug}`} className="min-w-0 flex-1 hover:text-terracotta-deep">
              <span className="block truncate font-serif text-2xl">{title}</span>
              <span className="text-sm text-muted">
                {categoryLabel[recipe.category]}, {recipe.status === 'draft' ? 'draft' : 'published'}
                {missing}
              </span>
            </Link>
            <Link to={`/admin/recipes/${recipe.id}/edit`} className={icon}>
              <Pencil aria-hidden="true" className="size-4" />
              <span className="sr-only">Edit {title}</span>
            </Link>
            <button
              type="button"
              className={icon}
              onClick={() => {
                if (window.confirm(`Delete "${title}" and its photos? This cannot be undone.`))
                  run(async () => (await deleteRecipe(recipe.id), reload()))
              }}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              <span className="sr-only">Delete {title}</span>
            </button>
          </li>
          )
        })}
      </ul>

      {!!tags.data?.length && (
        <section className="mt-14 max-w-xl">
          <h2 className="mb-3 text-3xl">Tags</h2>
          <ul>
            {tags.data.map((tag) => (
              <TagRow key={`${tag.id}-${tag.name}`} tag={tag} onDone={reload} run={run} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

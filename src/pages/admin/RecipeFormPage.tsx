import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import { BlocksEditor } from '../../components/admin/BlocksEditor'
import { IngredientsEditor } from '../../components/admin/IngredientsEditor'
import { PhotoField } from '../../components/admin/PhotoField'
import { SpicesEditor } from '../../components/admin/SpicesEditor'
import { field, label, primary, secondary } from '../../components/admin/styles'
import { TagPicker } from '../../components/admin/TagPicker'
import { Message } from '../../components/Message'
import { useAsync } from '../../hooks/useAsync'
import { site } from '../../lib/site'
import { saveRecipe } from '../../services/admin'
import { getRecipeById } from '../../services/recipes'
import type { Recipe, RecipeDraft, RecipeStatus } from '../../types/recipe'
import { capitalized } from '../../utils/capitalize'
import { emptyDraft, findProblem, toDraft } from '../../utils/draft'
import { categoryLabel } from '../../utils/format'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-5 border-b border-line pb-2 text-3xl">{title}</h2>
      {children}
    </section>
  )
}

const tabs = ['Recipe', 'Cooking'] as const
type Tab = (typeof tabs)[number]

function RecipeForm({ recipe }: { recipe: Recipe | null }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState<RecipeDraft>(() => (recipe ? toDraft(recipe) : emptyDraft()))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<Tab>('Recipe')
  const top = useRef<HTMLDivElement>(null)
  const unsaved = useRef(false)

  const change = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K] | ((old: RecipeDraft[K]) => RecipeDraft[K])) => {
    unsaved.current = true
    setDraft((current) => ({
      ...current,
      [key]: typeof value === 'function' ? (value as (old: RecipeDraft[K]) => RecipeDraft[K])(current[key]) : value,
    }))
  }

  // Ask before unsaved work is lost: inside the site, and on closing or reloading the tab.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => unsaved.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm('Leave without saving your changes?')) blocker.proceed()
    else blocker.reset()
  }, [blocker])
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (unsaved.current) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  function open(next: Tab) {
    setTab(next)
    top.current?.scrollIntoView({ block: 'nearest' })
  }

  async function save(status: RecipeStatus) {
    const problem = findProblem(draft)
    setError(problem ?? '')
    if (problem) {
      open('Recipe')
      return
    }
    setSaving(true)
    try {
      const slug = await saveRecipe(draft, status, recipe)
      unsaved.current = false
      navigate(`/recipes/${slug}`, { state: { saved: status === 'published' ? 'Published.' : 'Saved as a draft.' } })
    } catch (failure) {
      setError((failure as Error).message)
      setSaving(false)
    }
  }

  const published = recipe?.status === 'published'

  return (
    <form className="pt-8" onSubmit={(event) => event.preventDefault()}>
      <title>{`${recipe ? 'Edit recipe' : 'New recipe'} | ${site.name}`}</title>
      <h1 className="text-5xl">{recipe ? 'Edit recipe' : 'New recipe'}</h1>

      <div ref={top} role="group" aria-label="Recipe parts" className="mt-6 flex scroll-mt-20 gap-1 rounded-full bg-beige p-1">
        {tabs.map((name, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => open(name)}
            className="min-h-11 flex-1 rounded-full text-sm font-semibold text-muted transition-colors hover:text-espresso aria-pressed:bg-cream aria-pressed:text-espresso"
          >
            {index + 1}. {name}
          </button>
        ))}
      </div>

      <fieldset disabled={saving} className="min-w-0">
        <div hidden={tab !== 'Recipe'}>
          <Section title="Basics">
            <div className="space-y-5">
              <label className="block">
                <span className={label}>Title</span>
                <input value={draft.title} onChange={(e) => change('title', capitalized(e, draft.title, 'words'))} className={field} />
              </label>
              <label className="block">
                <span className={label}>Description</span>
                <input value={draft.description} onChange={(e) => change('description', capitalized(e, draft.description, 'words'))} className={field} />
              </label>
              <fieldset>
                <legend className={label}>Category</legend>
                <div className="flex gap-6">
                  {(['sweet', 'savory'] as const).map((value) => (
                    <label key={value} className="flex items-center gap-2 py-2">
                      <input
                        type="radio"
                        name="category"
                        checked={draft.category === value}
                        onChange={() => change('category', value)}
                        className="size-4 accent-terracotta-deep"
                      />
                      {categoryLabel[value]}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div>
                <span className={label}>Tags</span>
                <TagPicker selected={draft.tagIds} onChange={(update) => change('tagIds', update)} />
              </div>
            </div>
          </Section>

          <Section title="Cover photo">
            <PhotoField name="cover" photo={draft.cover} onChange={(photo) => change('cover', photo)} />
          </Section>
          <Section title="Shopping list">
            <IngredientsEditor
              items={draft.ingredients.filter((item) => !item.spice)}
              onChange={(items) => change('ingredients', (all) => [...items, ...all.filter((item) => item.spice)])}
            />
            <SpicesEditor
              items={draft.ingredients.filter((item) => item.spice)}
              onChange={(items) => change('ingredients', (all) => [...all.filter((item) => !item.spice), ...items])}
            />
            </Section>
            <Section title="Notes">
              <textarea
                aria-label="Notes"
                placeholder="One per line, e.g. 25 cm baking tray"
                rows={2}
                value={draft.notes}
                onChange={(e) => change('notes', capitalized(e, draft.notes))}
                className={`${field} field-sizing-content`}
              />
            </Section>
        </div>
        <div hidden={tab !== 'Cooking'}>
          <Section title="Cooking">
            <BlocksEditor blocks={draft.blocks} onChange={(update) => change('blocks', update)} />
          </Section>
        </div>
      </fieldset>

      <div className="sticky bottom-0 mt-8 border-t border-line bg-cream py-4">
        {error && <p role="alert" className="mb-3 text-terracotta-deep">{error}</p>}
        <div className="flex flex-wrap items-center justify-end gap-3">
          {tab === 'Cooking' && (
            <button type="button" className={`${secondary} mr-auto`} onClick={() => open('Recipe')}>
              Back
            </button>
          )}
          {saving && <span className="mr-auto text-muted">Saving, please wait</span>}
          <button type="button" className={secondary} disabled={saving} onClick={() => void save('draft')}>
            {published ? 'Unpublish' : 'Save draft and preview'}
          </button>
          <button type="button" className={tab === 'Cooking' ? primary : secondary} disabled={saving} onClick={() => void save('published')}>
            {published ? 'Save changes' : 'Publish'}
          </button>
          {tab === 'Recipe' && (
            <button type="button" className={primary} disabled={saving} onClick={() => open('Cooking')}>
              Next: Cooking
            </button>
          )}
        </div>
      </div>
    </form>
  )
}

export function RecipeFormPage() {
  const { id } = useParams()
  const { data: recipe, loading, failed } = useAsync(() => (id ? getRecipeById(id) : Promise.resolve(null)), id ?? 'new')

  if (loading) return <Message title="Loading recipe" />
  if (failed) return <Message title="The recipe could not be loaded">Refresh the page to try again.</Message>
  if (id && !recipe) return <Message title="Recipe not found" />
  return <RecipeForm key={id ?? 'new'} recipe={recipe ?? null} />
}

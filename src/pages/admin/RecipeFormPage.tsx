import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import { BlocksEditor } from '../../components/admin/BlocksEditor'
import { GalleryField } from '../../components/admin/GalleryField'
import { IngredientsEditor } from '../../components/admin/IngredientsEditor'
import { LanguageSide } from '../../components/admin/LanguageSide'
import { PhotoField } from '../../components/admin/PhotoField'
import { PhotoPromptButton } from '../../components/admin/PhotoPromptButton'
import { PromptPanel } from '../../components/admin/PromptPanel'
import { SpicesEditor } from '../../components/admin/SpicesEditor'
import { field, label, primary, secondary } from '../../components/admin/styles'
import { TagPicker } from '../../components/admin/TagPicker'
import { Message } from '../../components/Message'
import { useAsync } from '../../hooks/useAsync'
import { site } from '../../lib/site'
import { saveRecipe } from '../../services/admin'
import { getRecipeById, listTags } from '../../services/recipes'
import type { Lang, Recipe, RecipeDraft, RecipeStatus, TextDraft } from '../../types/recipe'
import { capitalized } from '../../utils/capitalize'
import { emptyDraft, findProblem, isWritten, toDraft } from '../../utils/draft'
import { categoryLabel } from '../../utils/format'
import { translationPrompt } from '../../lib/prompt'
import { toRecipeFile } from '../../utils/exportRecipe'
import { readRecipeFile } from '../../utils/importRecipe'
import { languageNames, languages } from '../../utils/localize'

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

const segment =
  'min-h-11 flex-1 rounded-full text-sm font-semibold text-muted transition-colors hover:text-espresso aria-pressed:bg-cream aria-pressed:text-espresso'

function RecipeForm({ recipe, twoSides }: { recipe: Recipe | null; twoSides: boolean }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState<RecipeDraft>(() => (recipe ? toDraft(recipe) : emptyDraft()))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<Tab>('Recipe')
  const top = useRef<HTMLDivElement>(null)
  // Both languages side by side, or the full form for one of them.
  const [view, setView] = useState<'sides' | 'write'>(twoSides ? 'sides' : 'write')
  const [lang, setLang] = useState<Lang>('en')
  const [fileErrors, setFileErrors] = useState<Partial<Record<Lang, string>>>({})
  const [notice, setNotice] = useState('')
  const tags = useAsync(listTags, 'tags').data ?? []
  const unsaved = useRef(false)

  const change = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K] | ((old: RecipeDraft[K]) => RecipeDraft[K])) => {
    unsaved.current = true
    setDraft((current) => ({
      ...current,
      [key]: typeof value === 'function' ? (value as (old: RecipeDraft[K]) => RecipeDraft[K])(current[key]) : value,
    }))
  }

  const written = draft.texts[lang]
  const otherLang: Lang = lang === 'en' ? 'bg' : 'en'
  const changeText = <K extends keyof TextDraft>(key: K, value: TextDraft[K] | ((old: TextDraft[K]) => TextDraft[K])) => {
    const language = lang
    change('texts', (texts) => ({
      ...texts,
      [language]: {
        ...texts[language],
        [key]: typeof value === 'function' ? (value as (old: TextDraft[K]) => TextDraft[K])(texts[language][key]) : value,
      },
    }))
  }

  async function importFile(side: Lang, file: File) {
    setNotice('')
    setError('')
    setFileErrors({})
    try {
      const found = readRecipeFile(await file.text())
      // The file knows its language, even when dropped on the other side.
      const target = found.lang
      if (
        isWritten(draft.texts[target]) &&
        !window.confirm(`Replace the ${languageNames[target]} version with this file? Its text and step photos are lost.`)
      )
        return
      const known = tags.filter((tag) => found.tags.includes(tag.slug)).map((tag) => tag.id)
      change('texts', (texts) => ({ ...texts, [target]: found.text }))
      change('tagIds', (ids) => [...new Set([...ids, ...known])])
      if (found.category) change('category', (category) => category || found.category)
      if (target !== side) setNotice(`That was the ${languageNames[target]} file, so it went to the ${languageNames[target]} side.`)
    } catch (problem) {
      setFileErrors({ [side]: (problem as Error).message })
    }
  }

  // A file dropped beside a drop area would otherwise replace the page.
  useEffect(() => {
    const ignore = (event: DragEvent) => {
      if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
    }
    window.addEventListener('dragover', ignore)
    window.addEventListener('drop', ignore)
    return () => {
      window.removeEventListener('dragover', ignore)
      window.removeEventListener('drop', ignore)
    }
  }, [])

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

  function show(next: 'sides' | 'write', language = lang) {
    setView(next)
    setLang(language)
    setTab('Recipe')
    setError('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  async function save(status: RecipeStatus) {
    const problem = findProblem(draft)
    setError(problem?.message ?? '')
    if (problem) {
      if (problem.lang) setLang(problem.lang)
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
  const heading = recipe ? 'Edit recipe' : 'New recipe'

  // Category, tags and the cover photo belong to the recipe, not to a language.
  const category = (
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
  )
  const tagPicker = (
    <div>
      <span className={label}>Tags</span>
      <TagPicker selected={draft.tagIds} onChange={(update) => change('tagIds', update)} />
    </div>
  )
  const coverField = (
    <>
      <PhotoField name="cover" photo={draft.cover} onChange={(photo) => change('cover', photo)}>
        <PhotoPromptButton dish={draft.texts.en.title.trim() || draft.texts.bg.title} />
      </PhotoField>
      {(draft.cover || draft.gallery.length > 0) && (
        <GalleryField photos={draft.gallery} onChange={(update) => change('gallery', update)} />
      )}
    </>
  )

  return (
    <form className={`mx-auto pt-8 ${view === 'write' ? 'max-w-4xl' : ''}`} onSubmit={(event) => event.preventDefault()}>
      <title>{`${heading} | ${site.name}`}</title>
      <h1 className="text-5xl">{heading}</h1>

      <fieldset disabled={saving} className="min-w-0">
        {/* The photos belong to the recipe, not to a language, so they come before everything. */}
        <Section title="Photos">{coverField}</Section>

        {view === 'sides' ? (
          <>
            <div className="mt-10 max-w-xl space-y-5">
              {category}
              {tagPicker}
            </div>
            <div className="mt-10">
              <PromptPanel tags={tags} />
            </div>
            {notice && <p role="status" className="mt-4 text-sm font-semibold">{notice}</p>}
            <div className="mt-8 grid gap-10 lg:grid-cols-2">
              {languages.map((side) => (
                <LanguageSide
                  key={side}
                  lang={side}
                  value={draft.texts[side]}
                  error={fileErrors[side]}
                  translation={() => {
                    const slugs = tags.filter((tag) => draft.tagIds.includes(tag.id)).map((tag) => tag.slug)
                    const file = toRecipeFile(draft.texts[side], side, draft.category, slugs)
                    return translationPrompt(file, side, side === 'en' ? 'bg' : 'en')
                  }}
                  onFile={(file) => void importFile(side, file)}
                  onChange={(update) => change('texts', (texts) => ({ ...texts, [side]: update(texts[side]) }))}
                  onEdit={() => show('write', side)}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <div role="group" aria-label="Language" className="mt-12 flex gap-1 rounded-full bg-beige p-1">
              {languages.map((value) => (
                <button key={value} type="button" lang={value} aria-pressed={lang === value} onClick={() => setLang(value)} className={segment}>
                  {languageNames[value]}
                </button>
              ))}
            </div>
            <div ref={top} role="group" aria-label="Recipe parts" className="mt-3 flex scroll-mt-20 gap-6 border-b border-line">
              {tabs.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={tab === name}
                  onClick={() => open(name)}
                  className="min-h-11 border-b-2 border-transparent text-sm font-semibold text-muted hover:text-espresso aria-pressed:border-terracotta aria-pressed:text-espresso"
                >
                  {index + 1}. {name}
                </button>
              ))}
            </div>

            {/* Keyed by language, so the editors never carry folded or open states across. */}
            <div key={lang} lang={lang}>
              <div hidden={tab !== 'Recipe'}>
                <Section title="Basics">
                  <div className="space-y-5">
                    <label className="block">
                      <span className={label}>Title</span>
                      <input
                        value={written.title}
                        // Bulgarian titles have a capital on the first word only.
                        onChange={(e) => changeText('title', capitalized(e, written.title, lang === 'en' ? 'words' : 'sentences'))}
                        className={field}
                      />
                    </label>
                    <label className="block">
                      <span className={label}>Description</span>
                      <input
                        value={written.description}
                        onChange={(e) => changeText('description', capitalized(e, written.description, lang === 'en' ? 'words' : 'sentences'))}
                        className={field}
                      />
                    </label>
                    {category}
                    {tagPicker}
                  </div>
                </Section>

                <Section title="Shopping list">
                  <IngredientsEditor
                    items={written.ingredients.filter((item) => !item.spice)}
                    onChange={(items) => changeText('ingredients', (all) => [...items, ...all.filter((item) => item.spice)])}
                  />
                  <SpicesEditor
                    items={written.ingredients.filter((item) => item.spice)}
                    onChange={(items) => changeText('ingredients', (all) => [...all.filter((item) => !item.spice), ...items])}
                  />
                </Section>
                <Section title="Notes">
                  <textarea
                    aria-label="Notes"
                    placeholder="One per line, e.g. 25 cm baking tray"
                    rows={2}
                    value={written.notes}
                    onChange={(e) => changeText('notes', capitalized(e, written.notes))}
                    className={`${field} field-sizing-content`}
                  />
                </Section>
              </div>
              <div hidden={tab !== 'Cooking'}>
                <Section title="Cooking">
                  <BlocksEditor
                    blocks={written.blocks}
                    onChange={(update) => changeText('blocks', update)}
                    borrow={{
                      from: languageNames[otherLang],
                      photos: draft.texts[otherLang].blocks.filter((block) => block.type === 'instruction').map((block) => block.photo),
                    }}
                  />
                </Section>
              </div>
            </div>
          </>
        )}
      </fieldset>

      <div className="sticky bottom-0 mt-8 border-t border-line bg-cream py-4">
        {error && <p role="alert" className="mb-3 text-terracotta-deep">{error}</p>}
        <div className="flex flex-wrap items-center justify-end gap-3">
          {view === 'write' && (
            <button type="button" className={`${secondary} mr-auto`} onClick={() => (tab === 'Cooking' ? open('Recipe') : show('sides'))}>
              {tab === 'Cooking' ? 'Back' : 'Both languages'}
            </button>
          )}
          {saving && <span className="text-muted">Saving, please wait</span>}
          <button type="button" className={secondary} disabled={saving} onClick={() => void save('draft')}>
            {published ? 'Unpublish' : 'Save draft and preview'}
          </button>
          <button
            type="button"
            className={view === 'sides' || tab === 'Cooking' ? primary : secondary}
            disabled={saving}
            onClick={() => void save('published')}
          >
            {published ? 'Save changes' : 'Publish'}
          </button>
          {view === 'write' && tab === 'Recipe' && (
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
  const { id, how } = useParams()
  const { data: recipe, loading, failed } = useAsync(() => (id ? getRecipeById(id) : Promise.resolve(null)), id ?? 'new')

  if (loading) return <Message title="Loading recipe" />
  if (failed) return <Message title="The recipe could not be loaded">Refresh the page to try again.</Message>
  if (id && !recipe) return <Message title="Recipe not found" />
  // An existing recipe opens with both languages side by side.
  return <RecipeForm key={id ?? how} recipe={recipe ?? null} twoSides={Boolean(id) || how === 'upload'} />
}

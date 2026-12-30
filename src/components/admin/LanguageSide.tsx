import { Check, Copy, FileUp, Pencil } from 'lucide-react'
import { useState } from 'react'
import { imageUrl } from '../../services/recipes'
import type { CookingBlock, DraftPhoto, Ingredient, Lang, TextDraft } from '../../types/recipe'
import { isWritten, usedBlocks, usedIngredients } from '../../utils/draft'
import { languageNames } from '../../utils/localize'
import { CookingBlocks } from '../CookingBlocks'
import { Photo } from '../Photo'
import { RecipeNotes } from '../RecipeNotes'
import { ShoppingList } from '../ShoppingList'
import { useText } from '../../hooks/useLanguage'
import { field, secondary } from './styles'

const source = (photo: DraftPhoto) => (photo ? ('url' in photo ? photo.url : photo.path) : undefined)

/** How this language will look on the recipe page. */
function Preview({ lang, value, cover }: { lang: Lang; value: TextDraft; cover: DraftPhoto }) {
  const t = useText(lang)
  const [checked, setChecked] = useState<string[]>([])
  const ingredients: Ingredient[] = usedIngredients(value).map((item, position) => ({
    id: item.key,
    language: lang,
    name: item.name,
    quantity: item.quantity || null,
    unit: item.spice ? 'spice' : null,
    description: item.description || null,
    position,
  }))
  const blocks = usedBlocks(value).map((block, position) => ({
    id: block.key,
    language: lang,
    type: block.type,
    position,
    content: {
      heading: block.heading,
      text: block.text,
      image_path: source(block.photo),
      image_caption: block.caption,
    },
  })) as CookingBlock[]

  return (
    <div lang={lang} className="space-y-8 pt-5">
      {cover && <Photo src={imageUrl(source(cover))} alt="" className="aspect-4/3 w-full rounded-2xl" />}
      <div>
        <h3 className="text-4xl leading-none">{value.title}</h3>
        {value.description && <p className="mt-3 leading-relaxed">{value.description}</p>}
      </div>
      {ingredients.length > 0 && (
        <section>
          <h4 className="mb-3 font-serif text-3xl">{t.shoppingList}</h4>
          <ShoppingList
            lang={lang}
            ingredients={ingredients}
            checked={checked}
            onToggle={(id) => setChecked((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))}
          />
        </section>
      )}
      {value.notes && (
        <section>
          <h4 className="mb-3 font-serif text-3xl">{t.notes}</h4>
          <RecipeNotes text={value.notes} />
        </section>
      )}
      {blocks.length > 0 && (
        <section>
          <h4 className="mb-5 font-serif text-3xl">{t.cooking}</h4>
          <CookingBlocks blocks={blocks} lang={lang} />
        </section>
      )}
    </div>
  )
}

interface Props {
  lang: Lang
  value: TextDraft
  cover: DraftPhoto
  error?: string
  /** The request to translate this side into the other language. */
  translation: () => string
  onFile: (file: File) => void
  onEdit: () => void
}

/** One half of the two-language screen: a place to drop the file, then its preview. */
export function LanguageSide({ lang, value, cover, error, translation, onFile, onEdit }: Props) {
  const [copied, setCopied] = useState(false)
  // Shown when copying is not allowed, to be copied by hand.
  const [byHand, setByHand] = useState('')
  const [over, setOver] = useState(false)
  const written = isWritten(value)
  const other = lang === 'en' ? 'Bulgarian' : 'English'

  async function copy() {
    const request = translation()
    try {
      await navigator.clipboard.writeText(request)
      setByHand('')
      setCopied(true)
    } catch {
      setByHand(request)
    }
  }

  const picker = (
    <input
      type="file"
      accept=".json,.txt,.md,application/json,text/plain"
      className="sr-only"
      onChange={(event) => {
        const file = event.target.files?.[0]
        if (file) onFile(file)
        event.target.value = ''
      }}
    />
  )

  return (
    <section
      aria-label={`${languageNames[lang]} version`}
      className={`min-w-0 rounded-2xl ${over ? 'outline-2 outline-dashed outline-sage' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        const file = event.dataTransfer.files[0]
        if (file) onFile(file)
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
        <h2 className="text-3xl">{languageNames[lang]}</h2>
        {written && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} onClick={() => void copy()}>
              {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
              {copied ? 'Copied' : 'Copy for translation'}
            </button>
            <label className={`${secondary} cursor-pointer focus-within:outline-2`}>
              <FileUp aria-hidden="true" className="size-4" /> Replace file
              {picker}
            </label>
            <button type="button" className={secondary} onClick={onEdit}>
              <Pencil aria-hidden="true" className="size-4" /> Edit
            </button>
          </div>
        )}
      </div>
      {copied && (
        <p role="status" className="mt-3 text-sm">
          Paste it to the AI, then drop the file it gives you on the {other} side.
        </p>
      )}
      {byHand && (
        <textarea aria-label="Text to copy for translation" readOnly rows={6} value={byHand} onFocus={(event) => event.target.select()} className={`${field} mt-3 text-sm`} />
      )}
      {error && <p role="alert" className="mt-3 text-sm text-terracotta-deep">{error}</p>}

      {written ? (
        <Preview lang={lang} value={value} cover={cover} />
      ) : (
        <>
          <label className="mt-5 grid min-h-52 cursor-pointer place-content-center justify-items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-beige/45 p-6 text-center transition-colors hover:border-sage focus-within:outline-2">
            <FileUp aria-hidden="true" className="size-8 text-sage" strokeWidth={1.5} />
            <span className="font-semibold">Drop the {lang === 'en' ? 'English' : 'Bulgarian'} file here</span>
            <span className="text-sm text-muted">or choose it</span>
            {picker}
          </label>
          <button type="button" className="mt-2 py-2 text-sm underline underline-offset-4" onClick={onEdit}>
            Write it by hand
          </button>
        </>
      )}
    </section>
  )
}

import { useText } from '../hooks/useLanguage'
import { imageUrl } from '../services/recipes'
import type { CookingBlock, Lang, PartBlock } from '../types/recipe'
import { splitParts } from '../utils/steps'
import { Bullet } from './Bullet'
import { Editable } from './Editable'
import { Photo } from './Photo'
import { Wait } from './Wait'

function Figure({ id, path, caption }: { id: string; path: string; caption?: string }) {
  return (
    <figure>
      <Photo src={imageUrl(path)} alt={caption ?? ''} className="aspect-4/3 w-full rounded-2xl" />
      {caption && <figcaption className="mt-2 text-sm text-muted">
          <Editable id={id} field="caption" value={caption} />
        </figcaption>}
    </figure>
  )
}

/** `large` is for cooking mode: bigger type, and no star column or indent. */
export function Block({ block, large, lang }: { block: Exclude<CookingBlock, PartBlock>; large?: boolean; lang?: Lang }) {
  const t = useText(lang)
  const indent = large ? '' : 'sm:ml-18'
  switch (block.type) {
    case 'instruction': {
      const { heading, text, image_path, image_caption } = block.content
      return (
        <div className={large ? '' : 'grid grid-cols-[2.5rem_1fr] sm:grid-cols-[4.5rem_1fr]'}>
          {!large && <Bullet className={heading ? 'mt-2.5 sm:mt-2' : 'mt-1.5 sm:mt-1'} />}
          <div className="space-y-3">
            {heading && <h3 className={`${large ? 'text-2xl sm:text-3xl' : 'text-3xl'} leading-tight font-semibold`}><Editable id={block.id} field="heading" value={heading} /></h3>}
            {text && <p className={`${large ? 'text-base sm:text-lg' : 'text-lg sm:text-base'} leading-relaxed whitespace-pre-line`}><Editable id={block.id} field="text" value={text} multiline /></p>}
            {image_path && <Figure id={block.id} path={image_path} caption={image_caption} />}
          </div>
        </div>
      )
    }
    case 'note':
      return (
        <aside className={`font-serif leading-snug italic ${large ? 'text-xl' : 'text-2xl sm:text-xl'} ${indent}`}>
          {block.content.heading && (
            <h3 className="mb-1 font-sans text-sm font-semibold not-italic">
              <Editable id={block.id} field="heading" value={block.content.heading} />
            </h3>
          )}
          <p className="whitespace-pre-line">
            <Editable id={block.id} field="text" value={block.content.text} multiline />
          </p>
        </aside>
      )
    case 'warning':
      return (
        <aside className={`rounded-2xl bg-terracotta/10 px-5 py-4 ${indent}`}>
          <h3 className="font-sans text-sm font-semibold text-terracotta-deep">
            {block.content.heading ? <Editable id={block.id} field="heading" value={block.content.heading} /> : t.important}
          </h3>
          <p className={`mt-1 leading-relaxed whitespace-pre-line ${large ? '' : 'sm:text-sm'}`}>
            <Editable id={block.id} field="text" value={block.content.text} multiline />
          </p>
        </aside>
      )
    case 'image':
      return (
        <div className={indent}>
          <Figure id={block.id} path={block.content.image_path} caption={block.content.image_caption} />
        </div>
      )
  }
}

export function CookingBlocks({ blocks, lang }: { blocks: CookingBlock[]; lang?: Lang }) {
  return (
    <div className="max-w-3xl space-y-14">
      {splitParts(blocks).map(({ part, blocks: inPart }) => (
        <div key={part?.id ?? 'start'} className="space-y-10">
          {part?.content.heading && <h3 className="border-b border-line pb-2 text-4xl text-terracotta-deep sm:text-3xl"><Editable id={part.id} field="heading" value={part.content.heading} /></h3>}
          {inPart.map((block) => (
            <Block key={block.id} block={block} lang={lang} />
          ))}
          {part?.content.text && <Wait id={part.id} text={part.content.text} lang={lang} />}
        </div>
      ))}
    </div>
  )
}

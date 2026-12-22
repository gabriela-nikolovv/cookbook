import { imageUrl } from '../services/recipes'
import type { CookingBlock } from '../types/recipe'
import { Photo } from './Photo'
import { StepTimer } from './StepTimer'

function Figure({ path, caption }: { path: string; caption?: string }) {
  return (
    <figure>
      <Photo src={imageUrl(path)} alt={caption ?? ''} className="aspect-4/3 w-full rounded-2xl" />
      {caption && <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>}
    </figure>
  )
}

/** `large` is for cooking mode: bigger type, and no number column or indent. */
export function Block({ block, step, large }: { block: CookingBlock; step?: number; large?: boolean }) {
  const indent = large ? '' : 'sm:ml-18'
  switch (block.type) {
    case 'instruction': {
      const { heading, text, image_path, image_caption, timer_seconds } = block.content
      return (
        <div className={large ? '' : 'grid grid-cols-[2.5rem_1fr] sm:grid-cols-[4.5rem_1fr]'}>
          {!large && <span className="font-serif text-4xl leading-none text-terracotta lining-nums sm:text-5xl">{step}</span>}
          <div className="space-y-3">
            {heading && <h3 className="text-2xl leading-tight sm:text-3xl">{heading}</h3>}
            <p className={`${large ? 'text-2xl' : 'text-lg'} leading-relaxed whitespace-pre-line`}>{text}</p>
            {timer_seconds && <StepTimer id={block.id} seconds={timer_seconds} />}
            {image_path && <Figure path={image_path} caption={image_caption} />}
          </div>
        </div>
      )
    }
    case 'note':
      return (
        <aside className={`font-serif text-2xl leading-snug italic ${indent}`}>
          {block.content.heading && (
            <h3 className="mb-1 font-sans text-sm font-semibold not-italic">{block.content.heading}</h3>
          )}
          <p className="whitespace-pre-line">{block.content.text}</p>
        </aside>
      )
    case 'warning':
      return (
        <aside className={`rounded-2xl bg-terracotta/10 px-5 py-4 ${indent}`}>
          <h3 className="font-sans text-sm font-semibold text-terracotta-deep">
            {block.content.heading || 'Important'}
          </h3>
          <p className={`mt-1 leading-relaxed whitespace-pre-line ${large ? 'text-xl' : ''}`}>{block.content.text}</p>
        </aside>
      )
    case 'image':
      return (
        <div className={indent}>
          <Figure path={block.content.image_path} caption={block.content.image_caption} />
        </div>
      )
  }
}

export function CookingBlocks({ blocks }: { blocks: CookingBlock[] }) {
  let step = 0
  return (
    <div className="max-w-3xl space-y-10">
      {blocks.map((block) => {
        if (block.type === 'instruction') step += 1
        return <Block key={block.id} block={block} step={step} />
      })}
    </div>
  )
}

import { Clock } from 'lucide-react'
import { imageUrl } from '../services/recipes'
import type { CookingBlock } from '../types/recipe'
import { formatTimer } from '../utils/format'
import { Photo } from './Photo'

function Figure({ path, caption }: { path: string; caption?: string }) {
  return (
    <figure>
      <Photo src={imageUrl(path)} alt={caption ?? ''} className="aspect-4/3 w-full" />
      {caption && <figcaption className="mt-2 text-sm text-muted">{caption}</figcaption>}
    </figure>
  )
}

function Block({ block, step }: { block: CookingBlock; step: number }) {
  switch (block.type) {
    case 'instruction': {
      const { heading, text, image_path, image_caption, timer_seconds } = block.content
      return (
        <div className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[4.5rem_1fr]">
          <span className="font-serif text-4xl leading-none text-terracotta lining-nums sm:text-5xl">{step}</span>
          <div className="space-y-3">
            {heading && <h3 className="text-2xl leading-tight sm:text-3xl">{heading}</h3>}
            <p className="text-lg leading-relaxed whitespace-pre-line">{text}</p>
            {timer_seconds && (
              <p className="flex items-center gap-2 font-semibold">
                <Clock aria-hidden="true" className="size-4" /> {formatTimer(timer_seconds)}
              </p>
            )}
            {image_path && <Figure path={image_path} caption={image_caption} />}
          </div>
        </div>
      )
    }
    case 'note':
      return (
        <aside className="font-serif text-2xl leading-snug italic sm:ml-18">
          {block.content.heading && (
            <h3 className="mb-1 font-sans text-sm font-semibold not-italic">{block.content.heading}</h3>
          )}
          <p className="whitespace-pre-line">{block.content.text}</p>
        </aside>
      )
    case 'warning':
      return (
        <aside className="border border-terracotta bg-white px-5 py-4 sm:ml-18">
          <h3 className="font-sans text-sm font-semibold text-terracotta-deep">
            {block.content.heading || 'Important'}
          </h3>
          <p className="mt-1 leading-relaxed whitespace-pre-line">{block.content.text}</p>
        </aside>
      )
    case 'image':
      return (
        <div className="sm:ml-18">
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

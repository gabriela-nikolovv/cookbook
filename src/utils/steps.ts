import type { CookingBlock } from '../types/recipe'

type Typed = { type: CookingBlock['type'] }

/**
 * A step is an instruction with whatever follows it. A part heading stands alone, and
 * notes before the first instruction of the recipe or of a part join that instruction.
 */
export function groupSteps<T extends Typed>(blocks: T[]): T[][] {
  const steps: T[][] = []
  let open = false // whether the last group can take more blocks
  let instructionSeen = false
  for (const block of blocks) {
    if (block.type === 'part') {
      steps.push([block])
      open = false
      instructionSeen = false
      continue
    }
    if (!open || (block.type === 'instruction' && instructionSeen)) steps.push([])
    if (block.type === 'instruction') instructionSeen = true
    open = true
    steps[steps.length - 1].push(block)
  }
  return steps
}

export interface Section<T> {
  part?: T
  blocks: T[]
}

/** The blocks cut at their part headings. Blocks before the first heading have no part. */
export function splitSections<T extends Typed>(blocks: T[]): Section<T>[] {
  const sections: Section<T>[] = []
  for (const block of blocks) {
    if (block.type === 'part') sections.push({ part: block, blocks: [] })
    else {
      if (!sections.length) sections.push({ blocks: [] })
      sections[sections.length - 1].blocks.push(block)
    }
  }
  return sections
}

export const joinSections = <T,>(sections: Section<T>[]): T[] =>
  sections.flatMap(({ part, blocks }) => (part ? [part, ...blocks] : blocks))

export const splitParts = (blocks: CookingBlock[]) =>
  splitSections(blocks) as {
    part?: Extract<CookingBlock, { type: 'part' }>
    blocks: Exclude<CookingBlock, { type: 'part' }>[]
  }[]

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

/** The recipe cut at its part headings. Blocks before the first heading have no part. */
export function splitParts(blocks: CookingBlock[]) {
  const parts: { part?: Extract<CookingBlock, { type: 'part' }>; blocks: Exclude<CookingBlock, { type: 'part' }>[] }[] = []
  for (const block of blocks) {
    if (block.type === 'part') parts.push({ part: block, blocks: [] })
    else {
      if (!parts.length) parts.push({ blocks: [] })
      parts[parts.length - 1].blocks.push(block)
    }
  }
  return parts
}

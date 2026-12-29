import type { CookingBlock } from '../types/recipe'

/** A step is an instruction with whatever follows it. Anything before the first one joins it. */
export function groupSteps<T extends { type: CookingBlock['type'] }>(blocks: T[]): T[][] {
  const steps: T[][] = []
  let instructionSeen = false
  for (const block of blocks) {
    if (steps.length === 0 || (block.type === 'instruction' && instructionSeen)) steps.push([])
    if (block.type === 'instruction') instructionSeen = true
    steps[steps.length - 1].push(block)
  }
  return steps
}

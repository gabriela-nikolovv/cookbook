// Where dragged cooking blocks end up. The blocks are one flat list.
import type { BlockDraft } from '../types/recipe'
import { move } from './list'
import { groupSteps, joinSections, splitSections } from './steps'

/** A step is known by its instruction, or by its first block if it has none. */
export const stepKey = (group: BlockDraft[]) => (group.find((block) => block.type === 'instruction') ?? group[0]).key

/** Onto another step, or onto a part's heading: first in an open part, last in a folded one. */
export function moveStep(blocks: BlockDraft[], key: string, to: { step: string } | { part: string; open: boolean }) {
  const groups = groupSteps(blocks)
  const from = groups.findIndex((group) => stepKey(group) === key)
  if (from < 0) return blocks
  if ('step' in to) {
    const at = groups.findIndex((group) => stepKey(group) === to.step)
    return at < 0 ? blocks : move(groups, from, at).flat()
  }
  const rest = groups.toSpliced(from, 1)
  let at = rest.findIndex((group) => group[0].key === to.part) + 1
  if (!to.open) while (at < rest.length && rest[at][0].type !== 'part') at++
  return rest.toSpliced(at, 0, groups[from]).flat()
}

/** A tip, important note or photo, onto another one or to the end of a step. */
export function moveExtra(blocks: BlockDraft[], key: string, to: { extra: string } | { step: string }) {
  const from = blocks.findIndex((block) => block.key === key)
  if (from < 0) return blocks
  if ('extra' in to) {
    const at = blocks.findIndex((block) => block.key === to.extra)
    return at < 0 ? blocks : move(blocks, from, at)
  }
  const rest = blocks.toSpliced(from, 1)
  const group = groupSteps(rest).find((item) => stepKey(item) === to.step)
  return group ? rest.toSpliced(rest.indexOf(group[group.length - 1]) + 1, 0, blocks[from]) : blocks
}

/** A part moves together with its steps. */
export function movePart(blocks: BlockDraft[], key: string, over: string) {
  const sections = splitSections(blocks)
  const from = sections.findIndex((section) => section.part?.key === key)
  const to = sections.findIndex((section) => section.part?.key === over)
  return from < 0 || to < 0 ? blocks : joinSections(move(sections, from, to))
}

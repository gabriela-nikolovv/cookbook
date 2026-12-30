import type { ChangeEvent } from 'react'

/** The letters to raise: the second group of each match. */
const starts = {
  words: /(^|[\s(/"„“-])(\p{Ll})/gu,
  // Not after "e.g." or "i.e.".
  sentences: /(^\s*|(?<!e\.g|i\.e)[.!?]\s+|\n\s*)(\p{Ll})/gu,
}

/** Little words that stay lowercase inside a title, once the word is finished. */
const little = /(?<=[^\s.!?:]\s+)(A|An|And|As|At|But|By|For|From|In|Into|Nor|Of|On|Or|Over|The|To|With|Without)(?=[\s,.;:!?)])/g

/**
 * The field's new value, with capitals set only on what was just typed or pasted,
 * so the rest of the text is never changed.
 */
export function capitalized(
  event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  before: string,
  mode: keyof typeof starts = 'sentences',
): string {
  const input = event.target
  const { value, selectionStart, selectionEnd } = input
  let from = 0
  while (from < value.length && value[from] === before[from]) from++

  let next = value.replace(starts[mode], (match, lead: string, letter: string, offset: number) => {
    const at = offset + lead.length
    return at >= from && at < (selectionEnd ?? 0) ? lead + letter.toUpperCase() : match
  })
  if (mode === 'words') {
    next = next.replace(little, (word, _, offset: number) => {
      const end = offset + word.length
      return end >= from && end < (selectionEnd ?? 0) ? word.toLowerCase() : word
    })
  }
  if (next !== value) {
    // Set here, so the cursor stays where it is.
    input.value = next
    input.setSelectionRange(selectionStart, selectionEnd)
  }
  return next
}

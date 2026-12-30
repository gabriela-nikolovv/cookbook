import { Bullet } from './Bullet'
import { Editable } from './Editable'

/** The recipe's own notes, one to a line. */
export function RecipeNotes({ text }: { text: string }) {
  const lines = text.split('\n').filter((line) => line.trim())
  return (
    <ul className="space-y-1.5 border-t border-line pt-4 text-sm">
      {lines.map((line, index) => (
        <li key={index} className="flex items-start gap-4">
          <Bullet className="mt-0.5" />
          <span>
            <Editable id="notes" field={String(index)} value={line.trim()} />
          </span>
        </li>
      ))}
    </ul>
  )
}

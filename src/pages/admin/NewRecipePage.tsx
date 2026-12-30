import { FileUp, PenLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { site } from '../../lib/site'

const choices = [
  { to: 'write', icon: PenLine, title: 'Write', text: 'Type the recipe yourself.' },
  { to: 'upload', icon: FileUp, title: 'Upload', text: 'Add the English and Bulgarian files.' },
]

export function NewRecipePage() {
  return (
    <div className="mx-auto max-w-2xl pt-8">
      <title>{`New recipe | ${site.name}`}</title>
      <h1 className="text-5xl">New recipe</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {choices.map(({ to, icon: Icon, title, text }) => (
          <Link
            key={to}
            to={to}
            className="grid justify-items-center gap-3 rounded-2xl border border-line px-6 py-10 text-center transition-colors hover:border-sage hover:bg-beige/45"
          >
            <Icon aria-hidden="true" className="size-9 text-sage" strokeWidth={1.5} />
            <span className="font-serif text-4xl">{title}</span>
            <span className="text-sm text-muted">{text}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

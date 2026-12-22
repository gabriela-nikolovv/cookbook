import { Link } from 'react-router-dom'
import { Message } from '../components/Message'

export function NotFoundPage() {
  return (
    <Message title="Page not found">
      <Link to="/recipes" className="underline underline-offset-4">
        See all recipes
      </Link>
    </Message>
  )
}

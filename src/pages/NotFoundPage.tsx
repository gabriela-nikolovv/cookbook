import { Link } from 'react-router-dom'
import { Message } from '../components/Message'
import { useText } from '../hooks/useLanguage'

export function NotFoundPage() {
  const t = useText()
  return (
    <Message title={t.pageNotFound}>
      <Link to="/recipes" className="underline underline-offset-4">
        {t.seeAll}
      </Link>
    </Message>
  )
}

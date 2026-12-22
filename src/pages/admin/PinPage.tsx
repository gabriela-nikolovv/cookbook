import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { primary } from '../../components/admin/styles'
import { useSession } from '../../hooks/useSession'
import { site } from '../../lib/site'
import { signInWithPin } from '../../services/auth'

export function PinPage() {
  const signedIn = useSession()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/admin/recipes/new'
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(value: string) {
    setBusy(true)
    setError('')
    try {
      await signInWithPin(value)
    } catch (problem) {
      setError((problem as Error).message)
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  if (signedIn && !busy) return <Navigate to={from} replace />

  return (
    <div className="page flex max-w-md flex-col items-center py-20 text-center">
      <title>{`PIN | ${site.name}`}</title>
      <h1 className="text-5xl">PIN</h1>
      <form
        className="mt-8 flex flex-col items-center gap-5"
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          if (pin.length === 5) void submit(pin)
        }}
      >
        <input
          aria-label="PIN"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          autoFocus
          maxLength={5}
          disabled={busy}
          value={pin}
          onChange={(event) => {
            const digits = event.target.value.replace(/\D/g, '')
            setPin(digits)
            if (digits.length === 5) void submit(digits)
          }}
          className="w-64 border-b-2 border-espresso bg-transparent py-2 pl-[0.6em] text-center text-4xl tracking-[0.6em] outline-none focus:border-terracotta-deep"
        />
        <button type="submit" className={primary} disabled={busy || pin.length !== 5}>
          {busy ? 'Checking' : 'Enter'}
        </button>
      </form>
      <p role="alert" className="mt-5 min-h-6 text-terracotta-deep">{error}</p>
    </div>
  )
}

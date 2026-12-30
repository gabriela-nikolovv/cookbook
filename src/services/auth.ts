import { supabase } from '../lib/supabase'

// A made-up address for the one admin account. The PIN is its password, checked by Supabase.
const ADMIN_EMAIL = 'admin@cookbook.local'
// Supabase wants at least 6 characters. Keep in step with supabase/set_pin.sql.
const PIN_PREFIX = 'cookbook-'

export type PinProblem = 'tooMany' | 'wrongPin' | 'offline' | 'notAdmin'

/** Throws an Error whose message is a PinProblem, so the screen can word it. */
export async function signInWithPin(pin: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password: PIN_PREFIX + pin })
  if (error) {
    if (error.status === 429) throw new Error('tooMany')
    if (error.code === 'invalid_credentials') throw new Error('wrongPin')
    throw new Error('offline')
  }
  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (!isAdmin) {
    await signOut()
    throw new Error('notAdmin')
  }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' })
}

/** Calls back with the current state, then on every change. */
export function watchSession(onChange: (signedIn: boolean) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => onChange(Boolean(session)))
  return () => data.subscription.unsubscribe()
}

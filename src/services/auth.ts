import { supabase } from '../lib/supabase'

// A made-up address for the one admin account. The PIN is its password, checked by Supabase.
const ADMIN_EMAIL = 'admin@cookbook.local'
// Supabase wants at least 6 characters. Keep in step with supabase/set_pin.sql.
const PIN_PREFIX = 'cookbook-'

export async function signInWithPin(pin: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password: PIN_PREFIX + pin })
  if (error) {
    if (error.status === 429) throw new Error('Too many tries. Wait a few minutes.')
    if (error.code === 'invalid_credentials') throw new Error('That PIN is not right.')
    throw new Error('Could not sign in. Check your connection.')
  }
  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (!isAdmin) {
    await signOut()
    throw new Error('This account may not edit recipes yet. Run set_pin.sql in Supabase.')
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

import { useEffect, useState } from 'react'
import { watchSession } from '../services/auth'

/** Undefined until the stored session has been read. */
export function useSession(): boolean | undefined {
  const [signedIn, setSignedIn] = useState<boolean>()
  useEffect(() => watchSession(setSignedIn), [])
  return signedIn
}

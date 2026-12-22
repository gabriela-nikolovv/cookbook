import { useEffect, useState } from 'react'

interface Settled<T> {
  key: string
  data?: T
  failed?: boolean
}

/**
 * Runs `load` whenever `key` changes and ignores answers that arrive late.
 * `data` keeps the previous result while the next one loads.
 */
export function useAsync<T>(load: () => Promise<T>, key: string) {
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  useEffect(() => {
    let current = true
    load().then(
      (data) => current && setSettled({ key, data }),
      () => current && setSettled({ key, failed: true }),
    )
    return () => {
      current = false
    }
    // `key` describes everything `load` depends on.
  }, [key])

  const loading = settled?.key !== key
  return { data: settled?.data, loading, failed: !loading && !!settled?.failed }
}

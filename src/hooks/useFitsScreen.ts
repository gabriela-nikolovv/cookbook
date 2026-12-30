import { useCallback, useState } from 'react'

/**
 * Whether an element is short enough to be seen whole, below `offset` pixels at the top.
 * Follows its height (a list being unfolded) and the window's.
 */
export function useFitsScreen(offset: number) {
  const [fits, setFits] = useState(false)
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (!element) return
      const check = () => setFits(element.offsetHeight + offset <= window.innerHeight)
      const observer = new ResizeObserver(check)
      observer.observe(element)
      window.addEventListener('resize', check)
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', check)
      }
    },
    [offset],
  )
  return [ref, fits] as const
}

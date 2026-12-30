import { useRef, type MouseEvent, type PointerEvent } from 'react'

/** A sideways swipe moves to the next (1) or previous (-1) item, and does not count as a tap. */
export function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const start = useRef<number | null>(null)
  const swiped = useRef(false)
  return {
    onPointerDown: (event: PointerEvent) => {
      start.current = event.clientX
      swiped.current = false
    },
    onPointerUp: (event: PointerEvent) => {
      if (start.current === null) return
      const moved = event.clientX - start.current
      start.current = null
      if (Math.abs(moved) < 40) return
      swiped.current = true
      onSwipe(moved < 0 ? 1 : -1)
    },
    onClickCapture: (event: MouseEvent) => {
      if (!swiped.current) return
      swiped.current = false
      event.stopPropagation()
    },
  }
}

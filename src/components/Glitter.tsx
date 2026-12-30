import { useEffect } from 'react'

const golds = ['#d4a24a', '#e3b962', '#f0d392']
// A slim four-pointed glint.
const STAR = 'polygon(50% 0, 57% 43%, 100% 50%, 57% 57%, 50% 100%, 43% 57%, 0 50%, 43% 43%)'

const between = (min: number, max: number) => min + Math.random() * (max - min)

/** Gold glints that twinkle behind the mouse, or where a finger taps. None with reduced motion. */
export function Glitter() {
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lastX = 0
    let lastY = 0
    let count = 0

    const sprinkle = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || still.matches) return
      if (Math.hypot(event.clientX - lastX, event.clientY - lastY) < 8) return
      lastX = event.clientX
      lastY = event.clientY

      for (let i = 0; i < 2; i++) sparkle()
    }

    // A finger hides what is under it, so a tap spreads wider. Scrolling is not a tap.
    let downX = 0
    let downY = 0
    const press = (event: PointerEvent) => {
      downX = event.clientX
      downY = event.clientY
    }
    const tap = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || still.matches) return
      if (Math.hypot(event.clientX - downX, event.clientY - downY) > 10) return
      lastX = event.clientX
      lastY = event.clientY
      for (let i = 0; i < 12; i++) sparkle(30)
    }

    const sparkle = (spread = 14) => {
      // Every fourth one is a glint, the rest are fine dust.
      const glint = ++count % 4 === 0
      const size = glint ? between(9, 13) : between(2, 4)
      const colour = golds[Math.floor(Math.random() * golds.length)]

      // The glow sits on the outer element, because a clip-path would cut it off.
      const spark = document.createElement('span')
      spark.setAttribute('aria-hidden', 'true')
      spark.style.cssText = `position:fixed;z-index:50;pointer-events:none;width:${size}px;height:${size}px;left:${lastX + between(-spread, spread) - size / 2}px;top:${lastY + between(-spread, spread) - size / 2}px;filter:drop-shadow(0 0 3px ${colour}) drop-shadow(0 0 6px ${colour})`
      const shape = document.createElement('span')
      shape.style.cssText = `display:block;width:100%;height:100%;background:${colour};${glint ? `clip-path:${STAR}` : 'border-radius:50%'}`
      spark.append(shape)
      document.body.append(spark)

      spark.animate(
        [
          { opacity: 0, transform: 'translateY(0) scale(0.3)' },
          { opacity: 1, transform: 'translateY(1px) scale(1)', offset: 0.2 },
          { opacity: 0.35, transform: 'translateY(3px) scale(0.7)', offset: 0.45 },
          { opacity: 0.9, transform: 'translateY(5px) scale(0.9)', offset: 0.65 },
          { opacity: 0, transform: 'translateY(8px) scale(0.2)' },
        ],
        { duration: between(700, 1100), easing: 'ease-out' },
      ).onfinish = () => spark.remove()
    }

    window.addEventListener('pointermove', sprinkle)
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', tap)
    return () => {
      window.removeEventListener('pointermove', sprinkle)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', tap)
    }
  }, [])

  return null
}

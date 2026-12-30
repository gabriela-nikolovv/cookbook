import { useState, type CSSProperties } from 'react'

const colours = ['bg-terracotta', 'bg-sage', 'bg-terracotta-deep', 'bg-[#d4a24a]', 'bg-[#f0d392]']
const between = (min: number, max: number) => min + Math.random() * (max - min)

/** A long shower of paper from the top of the screen. Nothing with reduced motion. */
export function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 320 }, (_, index) => ({
      colour: colours[index % colours.length],
      round: index % 3 === 0,
      style: {
        left: `${between(0, 100)}%`,
        width: between(6, 10),
        height: between(8, 15),
        animationDelay: `${between(0, 3)}s`,
        animationDuration: `${between(2.6, 4.4)}s`,
        '--drift': `${between(-18, 18)}vw`,
        '--spin': `${between(-900, 900)}deg`,
      } as CSSProperties,
    })),
  )

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden motion-reduce:hidden">
      {pieces.map(({ colour, round, style }, index) => (
        <span key={index} style={style} className={`confetti ${colour} ${round ? 'rounded-full' : 'rounded-xs'}`} />
      ))}
    </div>
  )
}

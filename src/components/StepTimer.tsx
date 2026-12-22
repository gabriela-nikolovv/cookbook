import { Clock, Pause, Play, RotateCcw } from 'lucide-react'
import { useTimers } from '../hooks/useTimers'
import { formatClock, formatTimer } from '../utils/format'

const button =
  'inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-sage hover:bg-beige'

export function StepTimer({ id, seconds }: { id: string; seconds: number }) {
  const { timers, now, start, pause, reset } = useTimers()
  const timer = timers[id]
  const running = Boolean(timer?.endsAt)
  const left = timer?.endsAt ? timer.endsAt - now : timer?.left

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="flex min-w-24 items-center gap-2 font-semibold tabular-nums">
        <Clock aria-hidden="true" className="size-4" />
        {timer ? <span className="text-2xl">{formatClock(Math.ceil(left! / 1000))}</span> : formatTimer(seconds)}
      </p>
      {timer?.done ? (
        <p role="alert" className="font-semibold text-terracotta-deep">Time is up</p>
      ) : (
        <button type="button" className={button} onClick={() => (running ? pause(id) : start(id, seconds))}>
          {running ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
          {running ? 'Pause' : timer ? 'Resume' : 'Start timer'}
        </button>
      )}
      {timer && (
        <button type="button" className={button} onClick={() => reset(id)}>
          <RotateCcw aria-hidden="true" className="size-4" /> Reset
        </button>
      )}
    </div>
  )
}

// The step timers of one recipe. Kept above the steps, so they run on while cooking mode moves around.
import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react'

interface Timer {
  left: number // milliseconds, while paused
  endsAt?: number // set while running
  done?: boolean
}

interface Timers {
  timers: Record<string, Timer>
  now: number
  start: (id: string, seconds: number) => void
  pause: (id: string) => void
  reset: (id: string) => void
}

const Context = createContext<Timers | null>(null)

export function useTimers(): Timers {
  return use(Context)!
}

function beep(audio: AudioContext) {
  for (const delay of [0, 0.45, 0.9]) {
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const from = audio.currentTime + delay
    tone.frequency.value = 880
    volume.gain.setValueAtTime(0.25, from)
    volume.gain.exponentialRampToValueAtTime(0.001, from + 0.35)
    tone.connect(volume).connect(audio.destination)
    tone.start(from)
    tone.stop(from + 0.35)
  }
}

export function TimersProvider({ children }: { children: ReactNode }) {
  const [timers, setTimers] = useState<Record<string, Timer>>({})
  const [now, setNow] = useState(() => Date.now())
  const audio = useRef<AudioContext | null>(null)
  const finished = useRef(0)

  const running = Object.values(timers).some((timer) => timer.endsAt)
  const done = Object.values(timers).filter((timer) => timer.done).length

  // Counting from the end time stays right even when a background tab is slowed down.
  useEffect(() => {
    if (!running) return
    const interval = setInterval(() => {
      const time = Date.now()
      setNow(time)
      setTimers((old) =>
        Object.fromEntries(
          Object.entries(old).map(([id, timer]) => [
            id,
            timer.endsAt && timer.endsAt <= time ? { left: 0, done: true } : timer,
          ]),
        ),
      )
    }, 250)
    return () => clearInterval(interval)
  }, [running])

  useEffect(() => {
    if (done > finished.current && audio.current) beep(audio.current)
    finished.current = done
  }, [done])

  useEffect(() => () => void audio.current?.close(), [])

  const start = (id: string, seconds: number) => {
    // Browsers only allow sound that was switched on by a tap.
    audio.current ??= new AudioContext()
    void audio.current.resume()
    const time = Date.now()
    setNow(time)
    setTimers((old) => ({ ...old, [id]: { left: 0, endsAt: time + (old[id]?.left || seconds * 1000) } }))
  }
  const pause = (id: string) =>
    setTimers((old) => ({ ...old, [id]: { left: Math.max(0, old[id].endsAt! - Date.now()) } }))
  const reset = (id: string) =>
    setTimers((old) => Object.fromEntries(Object.entries(old).filter(([other]) => other !== id)))

  return <Context value={{ timers, now, start, pause, reset }}>{children}</Context>
}

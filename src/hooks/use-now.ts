import { useEffect, useState } from 'react'

/** Current time, refreshed on each wall-clock second. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      setNow(Date.now())
      timer = setTimeout(tick, 1000 - (Date.now() % 1000))
    }
    timer = setTimeout(tick, 1000 - (Date.now() % 1000))
    // A backgrounded tab throttles timers; catch up the moment it returns.
    const onVisible = () => document.visibilityState === 'visible' && setNow(Date.now())
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  return now
}

/** `now` rounded down to the minute: a stable key for work that only changes on minute boundaries. */
export function minuteOf(now: number): number {
  return Math.floor(now / 60_000) * 60_000
}

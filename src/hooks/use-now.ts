import { useEffect, useState } from 'react'

/**
 * Preview aid: `?at=2026-12-24T12:00-05:00` runs the page as if it were opened
 * at that instant, with the clock still ticking from there.
 */
function previewOffset(): number {
  const at = new URLSearchParams(location.search).get('at')
  const instant = at ? Date.parse(at) : NaN
  return Number.isNaN(instant) ? 0 : instant - Date.now()
}

const OFFSET = previewOffset()
const clock = () => Date.now() + OFFSET

/** Current time, refreshed on each wall-clock second. */
export function useNow(): number {
  const [now, setNow] = useState(clock)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const tick = () => {
      setNow(clock())
      timer = setTimeout(tick, 1000 - (clock() % 1000))
    }
    timer = setTimeout(tick, 1000 - (clock() % 1000))
    // A backgrounded tab throttles timers; catch up the moment it returns.
    const onVisible = () => document.visibilityState === 'visible' && setNow(clock())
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

import { useEffect, useState } from 'react'
import { NO_OVERRIDES, type CalendarOverrides } from '@/lib/market'

const REFRESH_MS = 30 * 60_000

function isOverrides(value: unknown): value is CalendarOverrides {
  const v = value as CalendarOverrides | null
  return typeof v === 'object' && v !== null && typeof v.closed === 'object' && typeof v.early === 'object'
}

/**
 * Unscheduled closures published by the Worker. The built-in rules already
 * cover every regular holiday, so a failed request changes nothing.
 */
export function useCalendarOverrides(): CalendarOverrides {
  const [overrides, setOverrides] = useState(NO_OVERRIDES)
  useEffect(() => {
    const controller = new AbortController()
    const load = () =>
      fetch('/api/calendar', { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => isOverrides(data) && setOverrides(data))
        .catch(() => {})
    load()
    // A tab left open still picks up a newly announced closure.
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [])
  return overrides
}

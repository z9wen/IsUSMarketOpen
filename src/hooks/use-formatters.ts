import { useMemo } from 'react'
import { createFormatters, type Formatters } from '@/lib/format'
import { NEW_YORK } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

/** Formatters for the viewer's zone and for New York, in the viewer's language. */
export function useFormatters(): { local: Formatters; newYork: Formatters } {
  const { locale, timeZone } = usePreferences()
  return useMemo(
    () => ({ local: createFormatters(locale, timeZone), newYork: createFormatters(locale, NEW_YORK) }),
    [locale, timeZone],
  )
}

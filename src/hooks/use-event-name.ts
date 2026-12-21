import { useCallback } from 'react'
import type { EarlyCloseId, EventName, HolidayId } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

/** Translate a rule-based holiday or early close; pass an exchange-announced label through. */
export function useEventName(): (name: EventName<HolidayId | EarlyCloseId>) => string {
  const { dict } = usePreferences()
  return useCallback(
    (name) => {
      if ('label' in name) return name.label
      return name.id in dict.holiday ? dict.holiday[name.id as HolidayId] : dict.early[name.id as EarlyCloseId]
    },
    [dict],
  )
}

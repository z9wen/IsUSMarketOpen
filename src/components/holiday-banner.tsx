import { CalendarClock } from 'lucide-react'
import { useMemo } from 'react'
import { useEventName } from '@/hooks/use-event-name'
import { useFormatters } from '@/hooks/use-formatters'
import { minuteOf } from '@/hooks/use-now'
import { fill } from '@/i18n'
import { nextHolidayBreak, type CalendarOverrides } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

/** Show the banner once trading is this close to stopping for a holiday. */
const WITHIN_DAYS = 14

/** How long trading continues before the next holiday closure, and when it comes back. */
export function HolidayBanner({ now, overrides }: { now: number; overrides: CalendarOverrides }) {
  const { dict } = usePreferences()
  const { local } = useFormatters()
  const eventName = useEventName()
  const minute = minuteOf(now)
  const upcoming = useMemo(() => nextHolidayBreak(minute, WITHIN_DAYS, overrides), [minute, overrides])
  if (!upcoming) return null

  return (
    <aside className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-border pb-4 text-sm">
      <CalendarClock aria-hidden className="size-4 translate-y-0.5 self-center text-muted-foreground" />
      <span className="text-muted-foreground">{fill(dict.holidayBreak.label, { name: eventName(upcoming.name) })}</span>
      <span className="font-semibold tabular-nums">{local.timeLeft(upcoming.stopAt - minute)}</span>
      <span className="text-muted-foreground tabular-nums sm:ml-auto">
        {fill(dict.holidayBreak.window, {
          stop: local.weekdayTime(upcoming.stopAt),
          resume: local.weekdayTime(upcoming.resumeAt),
        })}
      </span>
    </aside>
  )
}

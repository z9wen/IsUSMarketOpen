import { useMemo } from 'react'
import { RowList, Section } from '@/components/section'
import { useEventName } from '@/hooks/use-event-name'
import { useFormatters } from '@/hooks/use-formatters'
import { fill } from '@/i18n'
import { NEW_YORK, upcomingEvents, wallClock, zonedInstant, type CalendarOverrides } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

const COUNT = 6
const EARLY_CLOSE_HOUR = 13

/** Upcoming full closures and 1:00 PM closes, by New York calendar date. */
export function ClosureList({ now, overrides }: { now: number; overrides: CalendarOverrides }) {
  const { dict } = usePreferences()
  const { local } = useFormatters()
  const eventName = useEventName()
  const today = wallClock(now, NEW_YORK).date
  const events = useMemo(() => upcomingEvents(today, COUNT, overrides), [today, overrides])

  return (
    <Section title={dict.events.title}>
      <RowList>
        {events.map((event) => (
          <li key={event.date} className="flex items-baseline justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="block">{eventName(event.name)}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">
                {local.date(event.date, event.date.slice(0, 4) !== today.slice(0, 4))}
              </span>
            </span>
            <span className="shrink-0 text-right">
              {event.type === 'closed' ? (
                <>
                  <span className="block">{dict.events.closed}</span>
                  <span className="block text-[0.8125rem] text-muted-foreground">{dict.events.noOvernight}</span>
                </>
              ) : (
                <span className="tabular-nums">
                  {fill(dict.events.closesAt, {
                    time: local.weekdayTime(zonedInstant(NEW_YORK, event.date, EARLY_CLOSE_HOUR)),
                  })}
                </span>
              )}
            </span>
          </li>
        ))}
      </RowList>
    </Section>
  )
}

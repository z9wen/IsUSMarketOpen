import { useMemo } from 'react'
import { Section } from '@/components/section'
import { SessionBar } from '@/components/session-bar'
import { SessionDot } from '@/components/session-dot'
import { useFormatters } from '@/hooks/use-formatters'
import { minuteOf } from '@/hooks/use-now'
import { addDays, SESSION_KINDS, sessionsBetween, wallClock, zonedInstant, type CalendarOverrides } from '@/lib/market'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/preferences/context'

const DAYS = 7
const TICKS = [0, 6, 12, 18, 24]

/** Seven of the viewer's days, one track each, so weekends and holidays show as gaps. */
export function WeekStrip({ now, overrides }: { now: number; overrides: CalendarOverrides }) {
  const { dict, timeZone } = usePreferences()
  const { local } = useFormatters()
  const minute = minuteOf(now)

  const days = useMemo(() => {
    const today = wallClock(minute, timeZone).date
    return Array.from({ length: DAYS }, (_, i) => {
      const date = addDays(today, i)
      const start = zonedInstant(timeZone, date)
      const end = zonedInstant(timeZone, addDays(date, 1))
      return { date, start, end, sessions: sessionsBetween(start, end, overrides) }
    })
  }, [minute, timeZone, overrides])

  const first = days[0]
  return (
    <Section title={dict.week.title}>
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-4">
        <span />
        <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
          {TICKS.map((hour) => (
            <span key={hour}>{local.hour(first.start + ((first.end - first.start) * hour) / 24)}</span>
          ))}
        </div>
        {days.map((day, i) => (
          <div key={day.date} className="contents">
            <span className={cn('text-sm tabular-nums', i === 0 ? 'font-semibold' : 'text-muted-foreground')}>
              {local.date(day.date)}
            </span>
            <SessionBar start={day.start} end={day.end} sessions={day.sessions} now={i === 0 ? now : undefined} />
          </div>
        ))}
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
        {SESSION_KINDS.map((kind) => (
          <li key={kind} className="flex items-center gap-2">
            <SessionDot tone={kind} />
            {dict.session[kind]}
          </li>
        ))}
      </ul>
    </Section>
  )
}

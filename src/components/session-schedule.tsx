import { useMemo } from 'react'
import { RowList, Section } from '@/components/section'
import { SessionDot } from '@/components/session-dot'
import { TimePair } from '@/components/time-pair'
import { useFormatters } from '@/hooks/use-formatters'
import { minuteOf } from '@/hooks/use-now'
import { sessionsBetween, type CalendarOverrides } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

const ROWS = 5
const WEEK = 7 * 86_400_000

/** The current session and the ones that follow, in both clocks. */
export function SessionSchedule({ now, overrides }: { now: number; overrides: CalendarOverrides }) {
  const { dict } = usePreferences()
  const { local, newYork } = useFormatters()
  const minute = minuteOf(now)
  const sessions = useMemo(() => sessionsBetween(minute, minute + WEEK, overrides).slice(0, ROWS), [minute, overrides])

  return (
    <Section title={dict.schedule.title}>
      <RowList>
        {sessions.map((s) => {
          const live = s.start <= now
          return (
            <li key={s.start} className="flex items-center justify-between gap-4 py-3" aria-current={live || undefined}>
              <span className="flex min-w-0 items-baseline gap-3">
                <SessionDot tone={s.kind} className={live ? undefined : 'opacity-45'} />
                <span className="min-w-0">
                  <span className={live ? 'block font-semibold' : 'block'}>{dict.session[s.kind]}</span>
                  {s.earlyClose && (s.kind === 'regular' || s.kind === 'post') && (
                    <span className="block text-[0.8125rem] text-muted-foreground">{dict.schedule.earlyClose}</span>
                  )}
                </span>
              </span>
              <TimePair
                local={`${local.smartTime(s.start, now)} – ${local.time(s.end)}`}
                newYork={`${newYork.weekdayTime(s.start)} – ${newYork.time(s.end)}`}
              />
            </li>
          )
        })}
      </RowList>
    </Section>
  )
}

import { SessionDot } from '@/components/session-dot'
import { useEventName } from '@/hooks/use-event-name'
import { useFormatters } from '@/hooks/use-formatters'
import { fill } from '@/i18n'
import type { MarketStatus, Session } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

/**
 * The answer to the question in the site's name. Only regular hours count as
 * "open"; an extended session is reported beneath, as something you can trade in.
 */
export function StatusHero({ status, now }: { status: MarketStatus; now: number }) {
  const { dict } = usePreferences()
  const { local, newYork } = useFormatters()
  const eventName = useEventName()
  const { current, closedReason, next, nextRegular } = status

  let detail: string
  if (current) detail = dict.detail[current.kind]
  else if (closedReason?.type === 'holiday') detail = fill(dict.closed.holiday, { name: eventName(closedReason.name) })
  else detail = dict.closed[closedReason?.type ?? 'weekend']

  const upcoming: Session[] = next.start === nextRegular.start ? [next] : [next, nextRegular]

  return (
    <div>
      <h1 className="text-display text-balance">
        {current ? dict.headline[current.kind === 'regular' ? 'regular' : 'offHours'] : dict.headline.closed}
      </h1>
      {current && current.kind !== 'regular' && (
        <p className="mt-4 flex items-center gap-3 text-xl font-medium">
          <SessionDot tone={current.kind} className="size-2.5" />
          {dict.headline[current.kind]}
        </p>
      )}
      <p className="mt-3 max-w-[34rem] text-lg leading-relaxed text-muted-foreground text-pretty">{detail}</p>
      <dl className="mt-10 max-w-[34rem] divide-y divide-border border-y border-border">
        {upcoming.map((s) => (
          <div key={s.start} className="flex items-baseline justify-between gap-6 py-3">
            <dt className="flex items-center gap-2.5">
              <SessionDot tone={s.kind} />
              {dict.session[s.kind]}
            </dt>
            <dd className="text-right tabular-nums">
              <span className="font-semibold">{local.smartTime(s.start, now)}</span>
              <span className="ml-3 text-sm text-muted-foreground">
                {dict.schedule.newYork} {newYork.weekdayTime(s.start)}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

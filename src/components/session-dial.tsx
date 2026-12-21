import { useMemo } from 'react'
import { Countdown } from '@/components/countdown'
import { SESSION_STROKE } from '@/components/session-tone'
import { useFormatters } from '@/hooks/use-formatters'
import { minuteOf } from '@/hooks/use-now'
import { fill, type Dict } from '@/i18n'
import { addDays, sessionsBetween, wallClock, zonedInstant, type CalendarOverrides, type MarketStatus } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

const SIZE = 400
const CENTER = SIZE / 2
const RADIUS = 172
/** Regular hours are the main event; extended sessions are drawn as a thinner band. */
const STROKE = 24
const THIN = 9
/** Degrees trimmed from each end of an arc so neighbours read as separate. */
const GAP = 0.7

function point(angle: number, radius: number): [number, number] {
  const rad = ((angle - 90) * Math.PI) / 180
  return [CENTER + radius * Math.cos(rad), CENTER + radius * Math.sin(rad)]
}

function arc(from: number, to: number): string {
  const [x0, y0] = point(from, RADIUS)
  const [x1, y1] = point(to, RADIUS)
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${RADIUS} ${RADIUS} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}

/** Count down to what matters most: the close while regular hours run, the next regular open otherwise. */
function countdownTo(status: MarketStatus, dict: Dict): { target: number; label: string } {
  if (status.current?.kind === 'regular') return { target: status.current.end, label: dict.countdown.closesIn }
  return { target: status.nextRegular.start, label: fill(dict.countdown.opensIn, { session: dict.session.regular }) }
}

/**
 * The viewer's day as a 24-hour dial: midnight at the top, each US session an
 * arc where it falls on their clock (regular hours heavy, extended sessions
 * light), a marker at the present moment, and the time to the next regular
 * open or close at the centre.
 */
export function SessionDial({ now, status, overrides }: { now: number; status: MarketStatus; overrides: CalendarOverrides }) {
  const { dict, timeZone } = usePreferences()
  const { local } = useFormatters()
  const minute = minuteOf(now)

  const { start, span, sessions } = useMemo(() => {
    const today = wallClock(minute, timeZone).date
    const start = zonedInstant(timeZone, today)
    const end = zonedInstant(timeZone, addDays(today, 1))
    return { start, span: end - start, sessions: sessionsBetween(start, end, overrides) }
  }, [minute, timeZone, overrides])

  const angle = (t: number) => Math.min(Math.max((t - start) / span, 0), 1) * 360
  const nowAngle = angle(now)
  const handInner = point(nowAngle, RADIUS - STROKE / 2 - 6)
  const handOuter = point(nowAngle, RADIUS + STROKE / 2 + 6)
  const { target, label } = countdownTo(status, dict)
  const summary = sessions
    .map((s) => `${dict.session[s.kind]} ${local.time(Math.max(s.start, start))}–${local.time(Math.min(s.end, start + span))}`)
    .join(', ')

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[25rem]">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${dict.timeline.title}: ${summary || dict.timeline.noTrading}`} className="size-full">
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" strokeWidth={THIN} className="stroke-muted" />
        {sessions.map((s, i) => {
          // Trim a gap only at a real session boundary; an arc cut by midnight runs to the edge,
          // so a session that spans midnight reads as one unbroken band.
          const from = angle(s.start) + (s.start > start ? GAP : 0)
          const to = angle(s.end) - (s.end < start + span ? GAP : 0)
          if (to <= from) return null
          return (
            <path
              key={s.start}
              d={arc(from, to)}
              pathLength={1}
              fill="none"
              strokeWidth={s.kind === 'regular' ? STROKE : THIN}
              className={`animate-arc-sweep ${SESSION_STROKE[s.kind]}`}
              style={{ animationDelay: `${i * 110}ms` }}
            />
          )
        })}
        {Array.from({ length: 24 }, (_, hour) => {
          const major = hour % 6 === 0
          const [x0, y0] = point(hour * 15, RADIUS - STROKE / 2 - 8)
          const [x1, y1] = point(hour * 15, RADIUS - STROKE / 2 - (major ? 17 : 12))
          return (
            <line
              key={hour}
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              strokeWidth={major ? 1.5 : 1}
              strokeLinecap="round"
              className={major ? 'stroke-foreground/50' : 'stroke-foreground/20'}
            />
          )
        })}
        {[0, 6, 12, 18].map((hour) => {
          const [x, y] = point(hour * 15, RADIUS - STROKE / 2 - 31)
          return (
            <text key={hour} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-[13px] font-medium tabular-nums">
              {String(hour).padStart(2, '0')}
            </text>
          )
        })}
        {/* The present: a hand that crosses the band and stands proud of it, so it shows on any colour. */}
        <line
          x1={handInner[0]}
          y1={handInner[1]}
          x2={handOuter[0]}
          y2={handOuter[1]}
          strokeWidth={5}
          strokeLinecap="round"
          className="animate-knob-in stroke-foreground"
          style={{ filter: 'drop-shadow(0 1px 2px rgb(0 0 0 / 0.55))' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Countdown target={target} now={now} className="mt-3 text-[clamp(2rem,9.5vw,2.75rem)]" />
        <p className="mt-4 text-sm text-muted-foreground tabular-nums">
          {dict.timeline.now} <span className="font-medium text-foreground">{local.time(now)}</span>
        </p>
      </div>
    </div>
  )
}

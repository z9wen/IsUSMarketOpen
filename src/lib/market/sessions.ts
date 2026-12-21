import {
  earlyCloseOn,
  holidayOn,
  isTradingDay,
  NO_OVERRIDES,
  upcomingEvents,
  type CalendarOverrides,
  type EventName,
  type HolidayId,
} from './calendar'
import { addDays, NEW_YORK, wallClock, zonedInstant, type IsoDate } from './time'

/**
 * The 23/5 trading day (NYSE Arca Rule 7.34-E, Nasdaq Night Session), in New York time:
 *
 *   overnight  21:00 (previous evening) – 04:00
 *   pre        04:00 – 09:30
 *   regular    09:30 – 16:00   (13:00 on early-close days)
 *   post       16:00 – 20:00   (13:00 – 17:00 on early-close days)
 *
 * The overnight session belongs to the trade date it leads into, so it runs
 * only on evenings followed by a trading day.
 */

export type SessionKind = 'overnight' | 'pre' | 'regular' | 'post'

export const SESSION_KINDS: readonly SessionKind[] = ['overnight', 'pre', 'regular', 'post']

export interface Session {
  kind: SessionKind
  /** Epoch ms, inclusive. */
  start: number
  /** Epoch ms, exclusive. */
  end: number
  tradeDate: IsoDate
  earlyClose: boolean
}

/** First overnight session: Sunday, December 6, 2026 at 9:00 PM ET. */
const OVERNIGHT_LAUNCH = zonedInstant(NEW_YORK, '2026-12-06', 21)

const ny = (date: IsoDate, hour: number, minute = 0) => zonedInstant(NEW_YORK, date, hour, minute)

export function sessionsForTradeDate(tradeDate: IsoDate, overrides = NO_OVERRIDES): Session[] {
  if (!isTradingDay(tradeDate, overrides)) return []
  const earlyClose = earlyCloseOn(tradeDate, overrides) !== null
  const close = earlyClose ? 13 : 16
  const bounds: [SessionKind, number, number][] = [
    ['overnight', ny(addDays(tradeDate, -1), 21), ny(tradeDate, 4)],
    ['pre', ny(tradeDate, 4), ny(tradeDate, 9, 30)],
    ['regular', ny(tradeDate, 9, 30), ny(tradeDate, close)],
    ['post', ny(tradeDate, close), ny(tradeDate, close + 4)],
  ]
  return bounds
    .filter(([kind, start]) => kind !== 'overnight' || start >= OVERNIGHT_LAUNCH)
    .map(([kind, start, end]) => ({ kind, start, end, tradeDate, earlyClose }))
}

/** Sessions overlapping [from, to), in order. */
export function sessionsBetween(from: number, to: number, overrides = NO_OVERRIDES): Session[] {
  const out: Session[] = []
  const last = addDays(wallClock(to, NEW_YORK).date, 1)
  for (let date = wallClock(from, NEW_YORK).date; date <= last; date = addDays(date, 1)) {
    for (const s of sessionsForTradeDate(date, overrides)) {
      if (s.end > from && s.start < to) out.push(s)
    }
  }
  return out
}

export type ClosedReason =
  | { type: 'pause' }
  | { type: 'weekend' }
  | { type: 'holiday'; date: IsoDate; name: EventName<HolidayId> }

export interface MarketStatus {
  /** The session trading right now, or null when nothing trades. */
  current: Session | null
  /** Why nothing trades; set only when `current` is null. */
  closedReason: ClosedReason | null
  /** The next session to open. */
  next: Session
  /** True when `next` opens the instant `current` ends. */
  nextIsContinuous: boolean
  /** When the state shown now stops being true. */
  changeAt: number
  /** The next regular (core) session to open. */
  nextRegular: Session
}

const LOOKAHEAD_DAYS = 12

function closedReason(now: number, next: Session, overrides: CalendarOverrides): ClosedReason {
  const today = wallClock(now, NEW_YORK).date
  // Nothing trades on a trading day only after its late session, so the gap either
  // leads straight into tonight's overnight session or spans the days until `next`.
  if (isTradingDay(today, overrides) && next.kind === 'overnight' && next.tradeDate === addDays(today, 1)) {
    return { type: 'pause' }
  }
  const from = isTradingDay(today, overrides) ? addDays(today, 1) : today
  for (let date = from; date < next.tradeDate; date = addDays(date, 1)) {
    const name = holidayOn(date, overrides)
    if (name) return { type: 'holiday', date, name }
  }
  return { type: 'weekend' }
}

export function marketStatus(now: number, overrides = NO_OVERRIDES): MarketStatus {
  const sessions = sessionsBetween(now, now + LOOKAHEAD_DAYS * 86_400_000, overrides)
  const current = sessions[0].start <= now ? sessions[0] : null
  const next = current ? sessions[1] : sessions[0]
  const nextRegular = sessions.find((s) => s.kind === 'regular' && s.start > now)!
  return {
    current,
    closedReason: current ? null : closedReason(now, next, overrides),
    next,
    nextIsContinuous: current !== null && next.start === current.end,
    changeAt: current ? current.end : next.start,
    nextRegular,
  }
}

export interface HolidayBreak {
  /** New York date of the holiday. */
  date: IsoDate
  name: EventName<HolidayId>
  /** End of the last session before the holiday. */
  stopAt: number
  /** Start of the first session after it. */
  resumeAt: number
}

const DAY = 86_400_000

/** The next holiday closure that has not begun yet, if trading stops for it within `withinDays`. */
export function nextHolidayBreak(now: number, withinDays: number, overrides = NO_OVERRIDES): HolidayBreak | null {
  const today = wallClock(now, NEW_YORK).date
  for (const event of upcomingEvents(today, 4, overrides)) {
    if (event.type !== 'closed') continue
    const midnight = ny(event.date, 0)
    const before = sessionsBetween(midnight - 6 * DAY, midnight, overrides)
    const after = sessionsBetween(midnight, midnight + LOOKAHEAD_DAYS * DAY, overrides)
    const stopAt = before.at(-1)?.end
    const resumeAt = after[0]?.start
    if (stopAt === undefined || resumeAt === undefined || stopAt <= now) continue
    return stopAt - now <= withinDays * DAY ? { date: event.date, name: event.name, stopAt, resumeAt } : null
  }
  return null
}

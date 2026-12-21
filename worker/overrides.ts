import { isWeekend, ruleEarlyCloses, ruleHolidays, type CalendarOverrides, type IsoDate } from '../src/lib/market'

/** One row of a market-holiday feed (Finnhub's shape). */
export interface FeedEntry {
  eventName: string
  /** YYYY-MM-DD, New York calendar date. */
  atDate: string
  /** Empty for a full closure, otherwise "09:30-13:00". */
  tradingHour: string
}

const ISO = /^\d{4}-\d{2}-\d{2}$/
const REGULAR_CLOSE = '16:00'

/**
 * Keep only what the built-in rules do not already know: closures and early
 * closes on dates the rules treat as ordinary trading days.
 */
export function overridesFromFeed(entries: readonly FeedEntry[], today: IsoDate): Pick<CalendarOverrides, 'closed' | 'early'> {
  const closed: Record<IsoDate, string> = {}
  const early: Record<IsoDate, string> = {}
  for (const { atDate, eventName, tradingHour } of entries) {
    if (!ISO.test(atDate) || atDate < today || isWeekend(atDate)) continue
    const year = Number(atDate.slice(0, 4))
    if (!tradingHour) {
      if (!ruleHolidays(year).has(atDate)) closed[atDate] = eventName
    } else {
      const close = tradingHour.split('-')[1]?.trim() ?? ''
      if (close && close < REGULAR_CLOSE && !ruleEarlyCloses(year).has(atDate)) early[atDate] = eventName
    }
  }
  return { closed: sorted(closed), early: sorted(early) }
}

function sorted(record: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)))
}

export function sameOverrides(a: Pick<CalendarOverrides, 'closed' | 'early'>, b: Pick<CalendarOverrides, 'closed' | 'early'>): boolean {
  return JSON.stringify([sorted(a.closed), sorted(a.early)]) === JSON.stringify([sorted(b.closed), sorted(b.early)])
}

type Entries = Pick<CalendarOverrides, 'closed' | 'early'>

/** Feed entries plus hand-written ones; manual wins, past dates drop out, a closure outranks an early close. */
export function mergeOverrides(feed: Entries, manual: Entries, today: IsoDate): Entries {
  const upcoming = (record: Record<string, string>) => Object.fromEntries(Object.entries(record).filter(([date]) => date >= today))
  const closed = sorted(upcoming({ ...feed.closed, ...manual.closed }))
  const early = sorted(upcoming({ ...feed.early, ...manual.early }))
  for (const date of Object.keys(closed)) delete early[date]
  return { closed, early }
}

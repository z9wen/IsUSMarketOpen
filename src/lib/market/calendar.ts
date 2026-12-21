import { addDays, dayOfWeek, isoDate, isWeekend, type IsoDate } from './time'

/**
 * US equity market calendar. Regular holidays and early closes follow fixed
 * NYSE/Nasdaq rules, so they are computed. Anything the rules cannot know
 * (a day of mourning, a weather closure) arrives as an override.
 */

export type HolidayId =
  | 'newYear'
  | 'mlk'
  | 'presidents'
  | 'goodFriday'
  | 'memorial'
  | 'juneteenth'
  | 'independence'
  | 'labor'
  | 'thanksgiving'
  | 'christmas'

export type EarlyCloseId = 'independenceEve' | 'thanksgivingFriday' | 'christmasEve'

/** A rule-based event carries an id to translate; an override carries the exchange's own wording. */
export type EventName<Id extends string> = { id: Id } | { label: string }

export interface CalendarOverrides {
  /** Unscheduled full closures: date → name as announced. */
  closed: Record<IsoDate, string>
  /** Unscheduled 1:00 PM closes: date → name as announced. */
  early: Record<IsoDate, string>
  updatedAt?: string
}

export const NO_OVERRIDES: CalendarOverrides = { closed: {}, early: {} }

function nthWeekday(year: number, month: number, weekday: number, n: number): IsoDate {
  const first = dayOfWeek(isoDate(year, month, 1))
  return isoDate(year, month, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7)
}

function lastWeekday(year: number, month: number, weekday: number): IsoDate {
  const firstOfNext = month === 12 ? isoDate(year + 1, 1, 1) : isoDate(year, month + 1, 1)
  const last = addDays(firstOfNext, -1)
  return addDays(last, -((dayOfWeek(last) - weekday + 7) % 7))
}

/** Easter Sunday, anonymous Gregorian algorithm. */
function easter(year: number): IsoDate {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return isoDate(year, month, day)
}

/** Saturday holidays are observed on Friday, Sunday holidays on Monday. */
function observed(date: IsoDate): IsoDate {
  const dow = dayOfWeek(date)
  if (dow === 6) return addDays(date, -1)
  if (dow === 0) return addDays(date, 1)
  return date
}

const holidayCache = new Map<number, Map<IsoDate, HolidayId>>()

export function ruleHolidays(year: number): Map<IsoDate, HolidayId> {
  let map = holidayCache.get(year)
  if (map) return map
  map = new Map()
  // New Year's Day on a Saturday is not observed: the Friday is the prior year's last trading day.
  const newYear = isoDate(year, 1, 1)
  if (dayOfWeek(newYear) !== 6) map.set(observed(newYear), 'newYear')
  map.set(nthWeekday(year, 1, 1, 3), 'mlk')
  map.set(nthWeekday(year, 2, 1, 3), 'presidents')
  map.set(addDays(easter(year), -2), 'goodFriday')
  map.set(lastWeekday(year, 5, 1), 'memorial')
  map.set(observed(isoDate(year, 6, 19)), 'juneteenth')
  map.set(observed(isoDate(year, 7, 4)), 'independence')
  map.set(nthWeekday(year, 9, 1, 1), 'labor')
  map.set(nthWeekday(year, 11, 4, 4), 'thanksgiving')
  map.set(observed(isoDate(year, 12, 25)), 'christmas')
  holidayCache.set(year, map)
  return map
}

const earlyCache = new Map<number, Map<IsoDate, EarlyCloseId>>()

export function ruleEarlyCloses(year: number): Map<IsoDate, EarlyCloseId> {
  let map = earlyCache.get(year)
  if (map) return map
  map = new Map()
  const holidays = ruleHolidays(year)
  const add = (date: IsoDate, id: EarlyCloseId) => {
    if (!isWeekend(date) && !holidays.has(date)) map!.set(date, id)
  }
  // July 3 closes early only when July 4 itself is a weekday holiday.
  if (!isWeekend(isoDate(year, 7, 4))) add(isoDate(year, 7, 3), 'independenceEve')
  add(addDays(nthWeekday(year, 11, 4, 4), 1), 'thanksgivingFriday')
  add(isoDate(year, 12, 24), 'christmasEve')
  earlyCache.set(year, map)
  return map
}

function yearOf(date: IsoDate): number {
  return Number(date.slice(0, 4))
}

export function holidayOn(date: IsoDate, overrides = NO_OVERRIDES): EventName<HolidayId> | null {
  const label = overrides.closed[date]
  if (label !== undefined) return { label }
  const id = ruleHolidays(yearOf(date)).get(date)
  return id ? { id } : null
}

export function earlyCloseOn(date: IsoDate, overrides = NO_OVERRIDES): EventName<EarlyCloseId> | null {
  if (holidayOn(date, overrides)) return null
  const label = overrides.early[date]
  if (label !== undefined) return { label }
  const id = ruleEarlyCloses(yearOf(date)).get(date)
  return id ? { id } : null
}

export function isTradingDay(date: IsoDate, overrides = NO_OVERRIDES): boolean {
  return !isWeekend(date) && !holidayOn(date, overrides)
}

export type CalendarEvent =
  | { type: 'closed'; date: IsoDate; name: EventName<HolidayId> }
  | { type: 'early'; date: IsoDate; name: EventName<EarlyCloseId> }

/** Closures and early closes from `from` (inclusive), soonest first. */
export function upcomingEvents(from: IsoDate, count: number, overrides = NO_OVERRIDES): CalendarEvent[] {
  const events: CalendarEvent[] = []
  for (let i = 0, date = from; i < 500 && events.length < count; i++, date = addDays(date, 1)) {
    if (isWeekend(date)) continue
    const holiday = holidayOn(date, overrides)
    if (holiday) {
      events.push({ type: 'closed', date, name: holiday })
      continue
    }
    const early = earlyCloseOn(date, overrides)
    if (early) events.push({ type: 'early', date, name: early })
  }
  return events
}

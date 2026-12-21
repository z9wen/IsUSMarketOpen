/** Time-zone helpers built on Intl only. Dates are ISO strings (YYYY-MM-DD), instants are epoch ms. */

export const NEW_YORK = 'America/New_York'

export type IsoDate = string

export interface WallClock {
  date: IsoDate
  hour: number
  minute: number
  second: number
}

const formatters = new Map<string, Intl.DateTimeFormat>()

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    formatters.set(timeZone, f)
  }
  return f
}

/** Wall-clock reading of an instant in a time zone. */
export function wallClock(instant: number, timeZone: string): WallClock {
  const p: Record<string, string> = {}
  for (const part of partsFormatter(timeZone).formatToParts(instant)) p[part.type] = part.value
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    hour: Number(p.hour),
    minute: Number(p.minute),
    second: Number(p.second),
  }
}

function wallAsUtc(w: WallClock): number {
  const [y, m, d] = w.date.split('-').map(Number)
  return Date.UTC(y, m - 1, d, w.hour, w.minute, w.second)
}

/** Offset of a zone from UTC at an instant, in minutes (east positive). */
export function offsetMinutes(instant: number, timeZone: string): number {
  const whole = Math.floor(instant / 1000) * 1000
  return (wallAsUtc(wallClock(whole, timeZone)) - whole) / 60_000
}

/** Instant at which a zone's wall clock reads the given date and time. */
export function zonedInstant(timeZone: string, date: IsoDate, hour = 0, minute = 0): number {
  const target = wallAsUtc({ date, hour, minute, second: 0 })
  let t = target
  for (let i = 0; i < 2; i++) t = target - offsetMinutes(t, timeZone) * 60_000
  return t
}

export function isoDate(y: number, m: number, d: number): IsoDate {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/** 0 = Sunday … 6 = Saturday. */
export function dayOfWeek(date: IsoDate): number {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export function isWeekend(date: IsoDate): boolean {
  const dow = dayOfWeek(date)
  return dow === 0 || dow === 6
}

import { NEW_YORK, offsetMinutes, wallClock, type IsoDate } from './time'

export interface ClockShift {
  /** First local date on which US market hours read differently. */
  date: IsoDate
  /** How far market hours move on the viewer's clock, in minutes. Negative = earlier. */
  minutes: number
}

const HOUR = 3_600_000

/**
 * The US and the viewer's zone change clocks on different dates (or the viewer's
 * never does), so market hours drift on the viewer's clock a few times a year.
 */
export function upcomingClockShift(timeZone: string, now: number, days = 21): ClockShift | null {
  const gap = (t: number) => offsetMinutes(t, timeZone) - offsetMinutes(t, NEW_YORK)
  const base = gap(now)
  for (let t = now + HOUR; t <= now + days * 24 * HOUR; t += HOUR) {
    const g = gap(t)
    if (g !== base) return { date: wallClock(t, timeZone).date, minutes: g - base }
  }
  return null
}

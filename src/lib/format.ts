import type { IsoDate } from '@/lib/market'

export interface Formatters {
  /** 9:30 AM */
  time(instant: number): string
  /** Mon 9:30 AM */
  weekdayTime(instant: number): string
  /** Time alone when the instant falls on the viewer's current day, weekday + time otherwise. */
  smartTime(instant: number, now: number): string
  /** Hour label for an axis tick. */
  hour(instant: number): string
  /** Fri, Dec 25 — for a calendar date, independent of any zone. */
  date(date: IsoDate, withYear?: boolean): string
  /** "1 hour", "30 minutes" */
  duration(minutes: number): string
  /** Coarse time left: "3 days 8 hours", then "8 hours 12 minutes" inside the last day. */
  timeLeft(ms: number): string
}

export function createFormatters(locale: string, timeZone: string): Formatters {
  const time = new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric', minute: '2-digit' })
  const weekdayTime = new Intl.DateTimeFormat(locale, { timeZone, weekday: 'short', hour: 'numeric', minute: '2-digit' })
  const hour = new Intl.DateTimeFormat(locale, { timeZone, hour: 'numeric' })
  const day = new Intl.DateTimeFormat('en-CA', { timeZone })
  const date = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' })
  const dateYear = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  const unit = (u: 'day' | 'hour' | 'minute') => new Intl.NumberFormat(locale, { style: 'unit', unit: u, unitDisplay: 'long' })
  return {
    time: (t) => time.format(t),
    weekdayTime: (t) => weekdayTime.format(t),
    smartTime: (t, now) => (day.format(t) === day.format(now) ? time.format(t) : weekdayTime.format(t)),
    hour: (t) => hour.format(t),
    date: (d, withYear) => (withYear ? dateYear : date).format(new Date(`${d}T00:00:00Z`)),
    duration: (minutes) => (minutes % 60 === 0 ? unit('hour').format(minutes / 60) : unit('minute').format(minutes)),
    timeLeft: (ms) => {
      const minutes = Math.max(0, Math.floor(ms / 60_000))
      const days = Math.floor(minutes / 1440)
      const hours = Math.floor((minutes % 1440) / 60)
      const parts = days > 0 ? [unit('day').format(days), unit('hour').format(hours)] : [unit('hour').format(hours), unit('minute').format(minutes % 60)]
      return parts.join(' ')
    },
  }
}

export interface Countdown {
  days: number
  /** HH:MM:SS, or H:MM:SS under ten hours. */
  clock: string
}

export function countdown(ms: number): Countdown {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const days = Math.floor(total / 86_400)
  const h = Math.floor((total % 86_400) / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return { days, clock: `${h}:${pad(m)}:${pad(s)}` }
}

/** "Asia/Ho_Chi_Minh" → "Ho Chi Minh" */
export function timeZoneCity(timeZone: string): string {
  return timeZone.slice(timeZone.lastIndexOf('/') + 1).replaceAll('_', ' ')
}

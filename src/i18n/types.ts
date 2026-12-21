import type { EarlyCloseId, HolidayId, SessionKind } from '@/lib/market'

/** Strings may contain {placeholders}; see `fill`. */
export interface Dict {
  meta: { title: string; description: string; question: string }
  /** Short noun for each session. */
  session: Record<SessionKind, string>
  /** What is happening right now. */
  headline: Record<SessionKind | 'closed', string>
  /** One line of context under the headline. */
  detail: Record<SessionKind, string>
  closed: { pause: string; weekend: string; holiday: string }
  countdown: { opensIn: string; startsIn: string; stopsIn: string; days: string }
  when: string
  timeline: { title: string; noTrading: string; now: string }
  holidayBreak: { label: string; window: string }
  week: { title: string }
  schedule: { title: string; yourTime: string; newYork: string; earlyClose: string }
  events: { title: string; closed: string; closesAt: string; noOvernight: string }
  holiday: Record<HolidayId, string>
  early: Record<EarlyCloseId, string>
  shift: { earlier: string; later: string }
  picker: { timeZone: string; search: string; empty: string; device: string; language: string }
  footer: { basis: string; disclaimer: string; sources: string }
}

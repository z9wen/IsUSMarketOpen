import type { Dict } from '../types'

export const en: Dict = {
  meta: {
    question: 'Is the US stock market open right now?',
    title: 'isusmarketopen · US market hours in your time zone',
    description:
      'Is the US stock market open right now? Night session, pre-market, regular and after-hours times for 23-hour trading, shown in your time zone, with holidays and early closes.',
  },
  session: { overnight: 'Night session', pre: 'Pre-market', regular: 'Regular hours', post: 'After hours' },
  headline: {
    offHours: 'Outside regular hours',
    overnight: 'Night session is trading',
    pre: 'Pre-market is trading',
    regular: 'The market is open',
    post: 'After hours is trading',
    closed: 'The market is closed',
  },
  detail: {
    overnight:
      'Limit orders only, on Nasdaq, NYSE Arca, Cboe EDGX, MEMX and 24X. Many brokers do not offer it yet.',
    pre: 'Extended hours. Fewer buyers and sellers, wider spreads.',
    regular: 'Regular session on every US exchange.',
    post: 'Extended hours. Fewer buyers and sellers, wider spreads.',
  },
  closed: {
    pause: 'Daily pause before the night session.',
    weekend: 'Closed for the weekend.',
    holiday: 'Closed for {name}.',
  },
  countdown: {
    opensIn: '{session} opens in',
    closesIn: 'Regular hours close in',
    days: '{n}d',
  },
  when: '{local} your time · {ny} New York',
  timeline: { title: 'Today on your clock', noTrading: 'No trading', now: 'Now' },
  holidayBreak: { label: '{name} closure in', window: 'Trading stops {stop} and resumes {resume}, your time.' },
  week: { title: 'Next 7 days' },
  schedule: { title: 'Coming up', yourTime: 'Your time', newYork: 'New York', earlyClose: 'Early close' },
  events: {
    title: 'Holidays and early closes',
    closed: 'Closed',
    closesAt: 'Closes at {time}',
    noOvernight: 'No night session the evening before',
  },
  holiday: {
    newYear: 'New Year’s Day',
    mlk: 'Martin Luther King Jr. Day',
    presidents: 'Presidents’ Day',
    goodFriday: 'Good Friday',
    memorial: 'Memorial Day',
    juneteenth: 'Juneteenth',
    independence: 'Independence Day',
    labor: 'Labor Day',
    thanksgiving: 'Thanksgiving',
    christmas: 'Christmas Day',
  },
  early: {
    independenceEve: 'Day before Independence Day',
    thanksgivingFriday: 'Day after Thanksgiving',
    christmasEve: 'Christmas Eve',
  },
  shift: {
    earlier: 'From {date}, US market hours fall {amount} earlier on your clock.',
    later: 'From {date}, US market hours fall {amount} later on your clock.',
  },
  picker: {
    timeZone: 'Time zone',
    search: 'Search city or region',
    empty: 'No time zone found',
    device: 'Use this device’s time zone',
    language: 'Language',
  },
  footer: {
    basis:
      'Hours follow NYSE Arca Rule 7.34-E and the Nasdaq Night Session, in effect since December 6, 2026. The New York Stock Exchange itself keeps its 9:30 AM to 4:00 PM session.',
    disclaimer: 'For reference only. Check with your broker before you trade.',
    sources: 'Sources',
  },
}

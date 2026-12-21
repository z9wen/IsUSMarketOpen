import { describe, expect, it } from 'vitest'
import {
  earlyCloseOn,
  marketStatus,
  nextHolidayBreak,
  NEW_YORK,
  ruleEarlyCloses,
  ruleHolidays,
  upcomingClockShift,
  wallClock,
  zonedInstant,
  type MarketStatus,
} from './index'

const at = (date: string, h: number, m = 0) => marketStatus(zonedInstant(NEW_YORK, date, h, m))
const nyTime = (t: number) => {
  const w = wallClock(t, NEW_YORK)
  return `${w.date} ${String(w.hour).padStart(2, '0')}:${String(w.minute).padStart(2, '0')}`
}
const kind = (s: MarketStatus) => s.current?.kind ?? `closed:${s.closedReason!.type}`

describe('time', () => {
  it('converts New York wall time across DST', () => {
    expect(new Date(zonedInstant(NEW_YORK, '2026-12-21', 9, 30)).toISOString()).toBe('2026-12-21T14:30:00.000Z')
    expect(new Date(zonedInstant(NEW_YORK, '2027-03-15', 9, 30)).toISOString()).toBe('2027-03-15T13:30:00.000Z')
  })
})

describe('calendar rules', () => {
  it('matches the published 2026 and 2027 holidays', () => {
    expect([...ruleHolidays(2026).keys()]).toEqual([
      '2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25',
      '2026-06-19', '2026-07-03', '2026-09-07', '2026-11-26', '2026-12-25',
    ])
    expect([...ruleHolidays(2027).keys()]).toEqual([
      '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31',
      '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24',
    ])
  })
  it('skips New Year when it falls on a Saturday', () => {
    expect([...ruleHolidays(2028).values()]).not.toContain('newYear')
    expect(ruleHolidays(2027).has('2027-12-31')).toBe(false)
  })
  it('computes early closes', () => {
    expect([...ruleEarlyCloses(2026).keys()]).toEqual(['2026-11-27', '2026-12-24'])
    expect([...ruleEarlyCloses(2027).keys()]).toEqual(['2027-11-26'])
    expect([...ruleEarlyCloses(2028).keys()]).toEqual(['2028-07-03', '2028-11-24'])
  })
  it('lets overrides add closures', () => {
    const o = { closed: { '2027-02-03': 'Day of mourning' }, early: {} }
    expect(marketStatus(zonedInstant(NEW_YORK, '2027-02-03', 10), o).current).toBeNull()
    expect(earlyCloseOn('2027-02-03', o)).toBeNull()
  })
})

describe('sessions', () => {
  it('walks a normal weekday', () => {
    expect(kind(at('2027-01-13', 3, 59))).toBe('overnight')
    expect(kind(at('2027-01-13', 4))).toBe('pre')
    expect(kind(at('2027-01-13', 9, 30))).toBe('regular')
    expect(kind(at('2027-01-13', 16))).toBe('post')
    expect(kind(at('2027-01-13', 20))).toBe('closed:pause')
    expect(kind(at('2027-01-13', 21))).toBe('overnight')
    expect(at('2027-01-13', 22).current!.tradeDate).toBe('2027-01-14')
  })
  it('has no overnight session on Friday or Saturday evening', () => {
    const fri = at('2027-01-08', 21, 30)
    expect(kind(fri)).toBe('closed:weekend')
    expect(nyTime(fri.next.start)).toBe('2027-01-10 21:00')
    expect(kind(at('2027-01-10', 20, 59))).toBe('closed:weekend')
    expect(kind(at('2027-01-10', 21))).toBe('overnight')
  })
  it('follows the NYSE Arca FAQ around Christmas 2026', () => {
    expect(kind(at('2026-12-24', 12, 59))).toBe('regular')
    expect(kind(at('2026-12-24', 13))).toBe('post')
    const eve = at('2026-12-24', 17)
    expect(kind(eve)).toBe('closed:holiday')
    expect(nyTime(eve.next.start)).toBe('2026-12-27 21:00')
    expect(kind(at('2026-12-25', 12))).toBe('closed:holiday')
  })
  it('follows the NYSE Arca FAQ around New Year 2027', () => {
    expect(kind(at('2026-12-31', 19, 59))).toBe('post')
    const nye = at('2026-12-31', 21, 30)
    expect(kind(nye)).toBe('closed:holiday')
    expect(nyTime(nye.next.start)).toBe('2027-01-03 21:00')
  })
  it('resumes on the evening of a Monday holiday', () => {
    const sun = at('2027-01-17', 22)
    expect(kind(sun)).toBe('closed:holiday')
    expect(nyTime(sun.next.start)).toBe('2027-01-18 21:00')
    expect(kind(at('2027-01-18', 12))).toBe('closed:holiday')
    expect(kind(at('2027-01-18', 21))).toBe('overnight')
  })
  it('resumes on the evening of a midweek holiday', () => {
    // Thanksgiving, Thursday November 25, 2027
    expect(kind(at('2027-11-24', 21))).toBe('closed:holiday')
    expect(kind(at('2027-11-25', 21))).toBe('overnight')
    expect(kind(at('2027-11-26', 13, 30))).toBe('post')
    expect(kind(at('2027-11-26', 17))).toBe('closed:weekend')
  })
  it('reports the next regular open', () => {
    expect(nyTime(at('2026-12-24', 18).nextRegular.start)).toBe('2026-12-28 09:30')
  })
})

describe('holiday break', () => {
  const brk = (date: string, h: number, days = 14) => nextHolidayBreak(zonedInstant(NEW_YORK, date, h), days)
  it('counts down to the last session before Christmas', () => {
    const b = brk('2026-12-21', 10)!
    expect(b.date).toBe('2026-12-25')
    expect(nyTime(b.stopAt)).toBe('2026-12-24 17:00')
    expect(nyTime(b.resumeAt)).toBe('2026-12-27 21:00')
  })
  it('moves on to the next holiday once a break has begun', () => {
    const b = brk('2026-12-24', 18)!
    expect(b.date).toBe('2027-01-01')
    expect(nyTime(b.stopAt)).toBe('2026-12-31 20:00')
    expect(nyTime(b.resumeAt)).toBe('2027-01-03 21:00')
  })
  it('treats a Monday holiday as starting on Friday evening', () => {
    const b = brk('2027-01-13', 10)!
    expect(nyTime(b.stopAt)).toBe('2027-01-15 20:00')
    expect(nyTime(b.resumeAt)).toBe('2027-01-18 21:00')
  })
  it('stays quiet when the next holiday is far off', () => {
    expect(brk('2027-03-01', 10)).toBeNull()
  })
})

describe('clock shift', () => {
  it('warns Taipei before US daylight time starts', () => {
    const shift = upcomingClockShift('Asia/Taipei', zonedInstant(NEW_YORK, '2027-03-08', 12))
    expect(shift).toEqual({ date: '2027-03-14', minutes: -60 })
  })
  it('is silent for New York itself', () => {
    expect(upcomingClockShift(NEW_YORK, zonedInstant(NEW_YORK, '2027-03-08', 12))).toBeNull()
  })
})

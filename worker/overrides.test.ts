import { describe, expect, it } from 'vitest'
import { mergeOverrides, overridesFromFeed, sameOverrides } from './overrides'

describe('overridesFromFeed', () => {
  const feed = [
    { eventName: 'Christmas', atDate: '2026-12-25', tradingHour: '' },
    { eventName: 'Christmas Eve', atDate: '2026-12-24', tradingHour: '09:30-13:00' },
    { eventName: 'National Day of Mourning', atDate: '2027-02-03', tradingHour: '' },
    { eventName: 'Special early close', atDate: '2027-02-04', tradingHour: '09:30-13:00' },
    { eventName: 'Old closure', atDate: '2026-01-09', tradingHour: '' },
    { eventName: 'Malformed', atDate: 'soon', tradingHour: '' },
  ]
  it('keeps only what the rules do not cover, from today on', () => {
    expect(overridesFromFeed(feed, '2026-12-21')).toEqual({
      closed: { '2027-02-03': 'National Day of Mourning' },
      early: { '2027-02-04': 'Special early close' },
    })
  })
  it('compares regardless of key order', () => {
    expect(sameOverrides({ closed: { b: '1', a: '2' }, early: {} }, { closed: { a: '2', b: '1' }, early: {} })).toBe(true)
    expect(sameOverrides({ closed: { a: '1' }, early: {} }, { closed: {}, early: {} })).toBe(false)
  })
})

describe('mergeOverrides', () => {
  it('adds manual entries, drops past dates and prefers a closure', () => {
    const feed = { closed: { '2027-02-03': 'Feed name' }, early: { '2027-02-04': 'Early' } }
    const manual = { closed: { '2027-02-03': 'Manual name', '2027-02-04': 'Storm', '2026-01-09': 'Old' }, early: {} }
    expect(mergeOverrides(feed, manual, '2026-12-21')).toEqual({
      closed: { '2027-02-03': 'Manual name', '2027-02-04': 'Storm' },
      early: {},
    })
  })
})

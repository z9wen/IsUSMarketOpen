import { describe, expect, it } from 'vitest'
import { detectLocale, DICTS, LOCALES, localeFromPath, localePath } from './index'

describe('detectLocale', () => {
  it('splits Chinese by script and region', () => {
    for (const tag of ['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant', 'zh-Hant-CN']) expect(detectLocale([tag])).toBe('zh-TW')
    for (const tag of ['zh', 'zh-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-HK']) expect(detectLocale([tag])).toBe('zh-CN')
  })
  it('takes the first supported preference and falls back to English', () => {
    expect(detectLocale(['de-DE', 'ja-JP', 'en'])).toBe('ja')
    expect(detectLocale(['ko-KR'])).toBe('ko')
    expect(detectLocale(['fr', 'de'])).toBe('en')
    expect(detectLocale([])).toBe('en')
  })
})

describe('paths', () => {
  it('round-trips every locale', () => {
    for (const l of LOCALES) expect(localeFromPath(localePath(l)) ?? 'en').toBe(l)
    expect(localeFromPath('/')).toBeNull()
    expect(localeFromPath('/ZH-TW')).toBe('zh-TW')
  })
})

describe('dictionaries', () => {
  const shape = (o: object): unknown =>
    Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'object' ? shape(v) : (v.match(/\{\w+\}/g) ?? []).sort()]))
  it('share keys and placeholders with English', () => {
    for (const l of LOCALES) expect(shape(DICTS[l])).toEqual(shape(DICTS.en))
  })
})

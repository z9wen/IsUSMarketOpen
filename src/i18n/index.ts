import { en } from './locales/en'
import { ja } from './locales/ja'
import { ko } from './locales/ko'
import { zhCN } from './locales/zh-CN'
import { zhTW } from './locales/zh-TW'
import type { Dict } from './types'

export type { Dict }

export const LOCALES = ['en', 'zh-TW', 'zh-CN', 'ja', 'ko'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

export const DICTS: Record<Locale, Dict> = { en, 'zh-TW': zhTW, 'zh-CN': zhCN, ja, ko }

/** Each language names itself. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  'zh-TW': '繁體中文',
  'zh-CN': '简体中文',
  ja: '日本語',
  ko: '한국어',
}

/** Language tag search engines expect for each locale. */
export const HREFLANG: Record<Locale, string> = { en: 'en', 'zh-TW': 'zh-Hant', 'zh-CN': 'zh-Hans', ja: 'ja', ko: 'ko' }

/** URL prefix per locale; English lives at the root. */
const SEGMENTS: Record<Locale, string> = { en: '', 'zh-TW': 'zh-tw', 'zh-CN': 'zh-cn', ja: 'ja', ko: 'ko' }

export function localePath(locale: Locale): string {
  return SEGMENTS[locale] ? `/${SEGMENTS[locale]}/` : '/'
}

/** Locale named by a URL path, or null when the path has no locale prefix. */
export function localeFromPath(pathname: string): Locale | null {
  const segment = pathname.split('/')[1]?.toLowerCase()
  if (!segment) return null
  return LOCALES.find((l) => SEGMENTS[l] === segment) ?? null
}

const TRADITIONAL_REGIONS = new Set(['TW', 'HK', 'MO'])

/** Map one BCP 47 tag to a supported locale, or null. */
export function matchLocale(tag: string): Locale | null {
  const [language, ...rest] = tag.toLowerCase().split('-')
  if (language === 'en') return 'en'
  if (language === 'ja') return 'ja'
  if (language === 'ko') return 'ko'
  if (language === 'zh') {
    if (rest.includes('hant')) return 'zh-TW'
    if (rest.includes('hans')) return 'zh-CN'
    return rest.some((r) => TRADITIONAL_REGIONS.has(r.toUpperCase())) ? 'zh-TW' : 'zh-CN'
  }
  return null
}

/** First supported language in the reader's preference order; English otherwise. */
export function detectLocale(preferred: readonly string[]): Locale {
  for (const tag of preferred) {
    const locale = matchLocale(tag)
    if (locale) return locale
  }
  return DEFAULT_LOCALE
}

/** Replace {name} placeholders. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
}

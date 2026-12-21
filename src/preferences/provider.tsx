import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { detectLocale, DICTS, localeFromPath, localePath, LOCALES, type Locale } from '@/i18n'
import { PreferencesContext, type Preferences } from './context'
import { readStored, writeStored } from './storage'

const LOCALE_KEY = 'locale'
const TIME_ZONE_KEY = 'timeZone'

function storedLocale(): Locale | null {
  const value = readStored(LOCALE_KEY)
  return LOCALES.find((l) => l === value) ?? null
}

/** The URL wins, then an explicit earlier choice, then the browser's language list. */
function initialLocale(): Locale {
  return localeFromPath(location.pathname) ?? storedLocale() ?? detectLocale(navigator.languages)
}

function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState(initialLocale)
  const deviceTimeZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])
  const [timeZone, setTimeZoneState] = useState(() => {
    const stored = readStored(TIME_ZONE_KEY)
    return stored && isValidTimeZone(stored) ? stored : deviceTimeZone
  })

  const setLocale = useCallback((next: Locale) => {
    writeStored(LOCALE_KEY, next)
    setLocaleState(next)
    if (localeFromPath(location.pathname) !== next || location.pathname !== localePath(next)) {
      history.pushState(null, '', localePath(next) + location.search)
    }
  }, [])

  const setTimeZone = useCallback(
    (next: string) => {
      writeStored(TIME_ZONE_KEY, next === deviceTimeZone ? null : next)
      setTimeZoneState(next)
    },
    [deviceTimeZone],
  )

  // Keep the address in step with the language, without a reload.
  useEffect(() => {
    if ((localeFromPath(location.pathname) ?? 'en') !== locale) {
      history.replaceState(null, '', localePath(locale) + location.search)
    }
    const onPop = () => setLocaleState(localeFromPath(location.pathname) ?? 'en')
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [locale])

  const dict = DICTS[locale]
  useEffect(() => {
    document.documentElement.lang = locale
    document.title = dict.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', dict.meta.description)
  }, [locale, dict])

  const value = useMemo<Preferences>(
    () => ({ locale, dict, setLocale, timeZone, deviceTimeZone, setTimeZone }),
    [locale, dict, setLocale, timeZone, deviceTimeZone, setTimeZone],
  )
  return <PreferencesContext value={value}>{children}</PreferencesContext>
}

import { createContext, useContext } from 'react'
import type { Dict, Locale } from '@/i18n'

export interface Preferences {
  locale: Locale
  dict: Dict
  setLocale: (locale: Locale) => void
  /** IANA zone the page is rendered in. */
  timeZone: string
  /** The zone the device reports. */
  deviceTimeZone: string
  setTimeZone: (timeZone: string) => void
}

export const PreferencesContext = createContext<Preferences | null>(null)

export function usePreferences(): Preferences {
  const value = useContext(PreferencesContext)
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider')
  return value
}

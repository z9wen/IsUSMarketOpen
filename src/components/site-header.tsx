import { LanguageMenu } from '@/components/language-menu'
import { TimeZonePicker } from '@/components/time-zone-picker'
import { localePath } from '@/i18n'
import { usePreferences } from '@/preferences/context'

export function SiteHeader() {
  const { locale } = usePreferences()
  return (
    <header>
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-5">
        <a href={localePath(locale)} className="rounded-sm text-[0.9375rem] font-semibold [font-stretch:112%]">
          isusmarketopen
        </a>
        <nav className="-mr-2.5 flex items-center gap-0.5">
          <TimeZonePicker />
          <LanguageMenu />
        </nav>
      </div>
    </header>
  )
}

import { useMemo } from 'react'
import { ClockShiftNotice } from '@/components/clock-shift-notice'
import { ClosureList } from '@/components/closure-list'
import { HolidayBanner } from '@/components/holiday-banner'
import { SessionDial } from '@/components/session-dial'
import { SessionSchedule } from '@/components/session-schedule'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { StatusHero } from '@/components/status-hero'
import { WeekStrip } from '@/components/week-strip'
import { useCalendarOverrides } from '@/hooks/use-calendar-overrides'
import { minuteOf, useNow } from '@/hooks/use-now'
import { marketStatus } from '@/lib/market'

export default function App() {
  const now = useNow()
  const overrides = useCalendarOverrides()
  // Sessions start and end on whole minutes, so the status only needs recomputing once a minute.
  const minute = minuteOf(now)
  const status = useMemo(() => marketStatus(minute, overrides), [minute, overrides])

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-14 px-5 pt-2 pb-20">
        <HolidayBanner now={now} overrides={overrides} />
        <section className="grid items-center gap-12 pb-8 lg:grid-cols-[1fr_25rem] lg:gap-16 py-4 sm:py-8">
          <StatusHero status={status} now={now} />
          <SessionDial now={now} status={status} overrides={overrides} />
        </section>
        <ClockShiftNotice now={now} />
        <WeekStrip now={now} overrides={overrides} />
        <SessionSchedule now={now} overrides={overrides} />
        <ClosureList now={now} overrides={overrides} />
        <SiteFooter />
      </main>
    </>
  )
}

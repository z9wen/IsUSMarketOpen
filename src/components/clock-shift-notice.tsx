import { Clock } from 'lucide-react'
import { useMemo } from 'react'
import { useFormatters } from '@/hooks/use-formatters'
import { minuteOf } from '@/hooks/use-now'
import { fill } from '@/i18n'
import { upcomingClockShift } from '@/lib/market'
import { usePreferences } from '@/preferences/context'

const HOUR = 3_600_000

/** Warns when a daylight-saving change is about to move market hours on the viewer's clock. */
export function ClockShiftNotice({ now }: { now: number }) {
  const { dict, timeZone } = usePreferences()
  const { local } = useFormatters()
  const hour = Math.floor(minuteOf(now) / HOUR) * HOUR
  const shift = useMemo(() => upcomingClockShift(timeZone, hour), [timeZone, hour])
  if (!shift) return null

  return (
    <p className="flex items-start gap-3 border-t border-border pt-6 text-sm leading-relaxed">
      <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      {fill(shift.minutes < 0 ? dict.shift.earlier : dict.shift.later, {
        date: local.date(shift.date),
        amount: local.duration(Math.abs(shift.minutes)),
      })}
    </p>
  )
}

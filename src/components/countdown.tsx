import { fill } from '@/i18n'
import { countdown } from '@/lib/format'
import { cn } from '@/lib/utils'
import { usePreferences } from '@/preferences/context'

/** Time left until `target`, to the second. */
export function Countdown({ target, now, className }: { target: number; now: number; className?: string }) {
  const { dict } = usePreferences()
  const { days, clock } = countdown(target - now)
  return (
    <p role="timer" className={cn('text-numeral', className)}>
      {days > 0 && <span className="mb-1 block text-[0.42em] tracking-normal">{fill(dict.countdown.days, { n: days })}</span>}
      {clock}
    </p>
  )
}

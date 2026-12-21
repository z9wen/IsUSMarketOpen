import { cn } from '@/lib/utils'
import { usePreferences } from '@/preferences/context'

/** The viewer's time, with New York's beneath it for reference. */
export function TimePair({ local, newYork, className }: { local: string; newYork: string; className?: string }) {
  const { dict } = usePreferences()
  return (
    <span className={cn('flex shrink-0 flex-col items-end tabular-nums', className)}>
      <span>{local}</span>
      <span className="text-[0.8125rem] text-muted-foreground">
        {dict.schedule.newYork} {newYork}
      </span>
    </span>
  )
}

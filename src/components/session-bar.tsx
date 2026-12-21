import { SESSION_BG } from '@/components/session-tone'
import type { Session } from '@/lib/market'
import { cn } from '@/lib/utils'

/** A stretch of time as a track, with each session drawn where it falls. */
export function SessionBar({
  start,
  end,
  sessions,
  now,
  className,
}: {
  start: number
  end: number
  sessions: readonly Session[]
  /** Draws a marker when it falls inside the track. */
  now?: number
  className?: string
}) {
  const percent = (t: number) => `${(Math.min(Math.max((t - start) / (end - start), 0), 1) * 100).toFixed(3)}%`
  const showNow = now !== undefined && now >= start && now < end
  return (
    <div className={cn('relative', className)}>
      <div className="relative h-3">
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" />
        {sessions.map((s) => (
          <span
            key={s.start}
            className={cn(
              'absolute top-1/2 -translate-y-1/2 rounded-full border-x border-background',
              // Regular hours are the main event; extended sessions are a thinner band.
              s.kind === 'regular' ? 'h-3' : 'h-1',
              SESSION_BG[s.kind],
              now !== undefined && s.end <= now && 'opacity-35',
            )}
            style={{ left: percent(s.start), right: `calc(100% - ${percent(s.end)})` }}
          />
        ))}
      </div>
      {showNow && (
        <span
          className="absolute -inset-y-1.5 w-0.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-background"
          style={{ left: percent(now) }}
        />
      )}
    </div>
  )
}

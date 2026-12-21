import { SESSION_BG, type SessionTone } from '@/components/session-tone'
import { cn } from '@/lib/utils'

export function SessionDot({ tone, className }: { tone: SessionTone; className?: string }) {
  return <span aria-hidden className={cn('inline-block size-2 shrink-0 self-center rounded-full', SESSION_BG[tone], className)} />
}

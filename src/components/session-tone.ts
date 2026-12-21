import type { SessionKind } from '@/lib/market'

export type SessionTone = SessionKind | 'closed'

/** Classes and colour per session. Spelled out in full so Tailwind can see each one. */
export const SESSION_BG: Record<SessionTone, string> = {
  overnight: 'bg-session-overnight',
  pre: 'bg-session-pre',
  regular: 'bg-session-regular',
  post: 'bg-session-post',
  closed: 'bg-session-closed',
}

export const SESSION_STROKE: Record<SessionTone, string> = {
  overnight: 'stroke-session-overnight',
  pre: 'stroke-session-pre',
  regular: 'stroke-session-regular',
  post: 'stroke-session-post',
  closed: 'stroke-session-closed',
}

export const SESSION_VAR: Record<SessionTone, string> = {
  overnight: 'var(--session-overnight)',
  pre: 'var(--session-pre)',
  regular: 'var(--session-regular)',
  post: 'var(--session-post)',
  closed: 'var(--session-closed)',
}

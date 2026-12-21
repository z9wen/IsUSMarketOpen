import { NEW_YORK, wallClock, type CalendarOverrides } from '../src/lib/market'
import { mergeOverrides, overridesFromFeed, sameOverrides, type FeedEntry } from './overrides'

interface Env {
  ASSETS: Fetcher
  CALENDAR: KVNamespace
  /** Secret. Without it the hourly check is skipped and the site runs on built-in rules alone. */
  FINNHUB_TOKEN?: string
}

/** Written by the scheduled check. */
const KEY = 'overrides'
/** Written by hand (see README); the scheduled check never touches it. */
const MANUAL_KEY = 'manual'
const EMPTY: CalendarOverrides = { closed: {}, early: {} }
const FEED = 'https://finnhub.io/api/v1/stock/market-holiday?exchange=US'

async function fetchFeed(token: string): Promise<FeedEntry[]> {
  const response = await fetch(FEED, { headers: { 'X-Finnhub-Token': token } })
  if (!response.ok) throw new Error(`Holiday feed responded ${response.status}`)
  const body = (await response.json()) as { data?: unknown }
  if (!Array.isArray(body.data) || body.data.length === 0) throw new Error('Holiday feed returned no entries')
  return body.data.filter(
    (e): e is FeedEntry =>
      typeof e?.atDate === 'string' && typeof e?.eventName === 'string' && typeof (e?.tradingHour ?? '') === 'string',
  ).map((e) => ({ ...e, tradingHour: e.tradingHour ?? '' }))
}

/** Compare the feed with the built-in rules and store any closure the rules cannot know about. */
async function refresh(env: Env): Promise<void> {
  if (!env.FINNHUB_TOKEN) {
    console.warn('FINNHUB_TOKEN is not set; skipping the holiday check.')
    return
  }
  const today = wallClock(Date.now(), NEW_YORK).date
  const next = overridesFromFeed(await fetchFeed(env.FINNHUB_TOKEN), today)
  const stored = (await env.CALENDAR.get<CalendarOverrides>(KEY, 'json')) ?? EMPTY
  if (sameOverrides(stored, next)) return
  await env.CALENDAR.put(KEY, JSON.stringify({ ...next, updatedAt: new Date().toISOString() }))
  console.log('Calendar overrides updated', JSON.stringify(next))
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/calendar') {
      const [feed, manual] = await Promise.all([
        env.CALENDAR.get<CalendarOverrides>(KEY, 'json'),
        env.CALENDAR.get<CalendarOverrides>(MANUAL_KEY, 'json'),
      ])
      const today = wallClock(Date.now(), NEW_YORK).date
      const overrides = mergeOverrides(feed ?? EMPTY, { closed: manual?.closed ?? {}, early: manual?.early ?? {} }, today)
      return Response.json(overrides, { headers: { 'Cache-Control': 'public, max-age=900' } })
    }
    if (pathname.startsWith('/api/')) return new Response('Not found', { status: 404 })
    return env.ASSETS.fetch(request)
  },

  async scheduled(_controller, env, ctx): Promise<void> {
    ctx.waitUntil(refresh(env))
  },
} satisfies ExportedHandler<Env>

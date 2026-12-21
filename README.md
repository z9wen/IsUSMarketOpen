# isusmarketopen

US stock market hours in the visitor's time zone, built for 23-hour trading
(night session, pre-market, regular hours, after hours), with holidays and
early closes.

## How it works

- `src/lib/market/` is the engine: pure functions, New York time throughout.
  Regular holidays and early closes are computed from the exchange rules; the
  night session runs only on evenings followed by a trading day.
- `worker/` serves the site and `/api/calendar`, and checks a holiday feed every
  hour for closures the rules cannot know (a day of mourning, a storm).
- `build/seo-plugin.ts` writes one HTML page per language with its own title,
  description, canonical URL and hreflang links, plus `sitemap.xml`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm test` | Engine, language detection and Worker tests |
| `npm run preview` | Build, then run the Worker locally |
| `npm run deploy` | Build, then deploy to Cloudflare |

## Deploying

1. `npx wrangler login`
2. `npm run deploy`. Set `SITE_URL` to the public origin; it goes into canonical
   URLs and the sitemap.
3. Optional, for the hourly check: `npx wrangler secret put FINNHUB_TOKEN`.
   Without it the site runs on the built-in rules alone.

## Adding a closure by hand

When an exchange announces an unscheduled closure, publish it without waiting
for the feed. Dates are New York calendar dates; names are shown as written.

```sh
npx wrangler kv key put manual '{"closed":{"2027-02-03":"National Day of Mourning"},"early":{}}' --binding CALENDAR --remote
```

`early` marks a 1:00 PM close. The site picks the change up within about 15
minutes. Past dates are ignored, so old entries need no cleanup.

## Previewing another moment

Add `?at=` with a time to see the page as it would look then, for example
`/?at=2026-12-24T15:00-05:00` (3:00 PM in New York on Christmas Eve).

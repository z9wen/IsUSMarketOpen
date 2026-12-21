import type { Plugin } from 'vite'
import { DICTS, HREFLANG, LOCALES, localePath, type Dict, type Locale } from '../src/i18n/index.ts'

/**
 * Writes one HTML page per language (/, /zh-tw/, /zh-cn/, /ja/, /ko/), each with
 * its own title, description, canonical URL, hreflang alternates, Open Graph
 * tags and structured data, plus a sitemap and robots.txt.
 *
 * Each page also carries a short static summary inside #root, so a crawler that
 * does not run JavaScript still reads real content in the right language. React
 * replaces it on mount.
 */

const OG_LOCALE: Record<Locale, string> = { en: 'en_US', 'zh-TW': 'zh_TW', 'zh-CN': 'zh_CN', ja: 'ja_JP', ko: 'ko_KR' }

/** Session hours in New York time; the same every trading day. */
const HOURS = [
  ['overnight', 21, 0, 4, 0],
  ['pre', 4, 0, 9, 30],
  ['regular', 9, 30, 16, 0],
  ['post', 16, 0, 20, 0],
] as const

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function head(locale: Locale, dict: Dict, site: string): string {
  const url = site + localePath(locale)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'isusmarketopen',
    url,
    inLanguage: HREFLANG[locale],
    description: dict.meta.description,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  }
  return [
    `<title>${escape(dict.meta.title)}</title>`,
    `<meta name="description" content="${escape(dict.meta.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LOCALES.map((l) => `<link rel="alternate" hreflang="${HREFLANG[l]}" href="${site + localePath(l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${site}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="isusmarketopen" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${escape(dict.meta.title)}" />`,
    `<meta property="og:description" content="${escape(dict.meta.description)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[locale]}" />`,
    ...LOCALES.filter((l) => l !== locale).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`),
    `<meta name="twitter:card" content="summary" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
}

function body(locale: Locale, dict: Dict): string {
  const time = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' })
  const at = (h: number, m: number) => time.format(Date.UTC(2000, 0, 1, h, m))
  const rows = HOURS.map(
    ([kind, h1, m1, h2, m2]) => `<li>${escape(dict.session[kind])}: ${at(h1, m1)} – ${at(h2, m2)} (${escape(dict.schedule.newYork)})</li>`,
  ).join('')
  return `<main><h1>${escape(dict.meta.question)}</h1><p>${escape(dict.meta.description)}</p><ul>${rows}</ul><p>${escape(dict.footer.basis)}</p></main>`
}

function sitemap(site: string): string {
  const alternates = [
    ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${site + localePath(l)}" />`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${site}/" />`,
  ].join('\n')
  const urls = LOCALES.map((l) => `  <url>\n    <loc>${site + localePath(l)}</loc>\n${alternates}\n  </url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`
}

export function seo({ site }: { site: string }): Plugin {
  const origin = site.replace(/\/+$/, '')
  return {
    name: 'isusmarketopen:seo',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const page = bundle['index.html']
      if (!page || page.type !== 'asset') throw new Error('seo: index.html was not emitted')
      const template = String(page.source)
      if (!/<!--seo:head-->[\s\S]*<!--\/seo:head-->/.test(template) || !template.includes('<!--seo:body-->')) {
        throw new Error('seo: index.html is missing its seo markers')
      }
      for (const locale of LOCALES) {
        const dict = DICTS[locale]
        const html = template
          .replace('<html lang="en">', `<html lang="${locale}">`)
          .replace(/<!--seo:head-->[\s\S]*<!--\/seo:head-->/, () => head(locale, dict, origin))
          .replace('<!--seo:body-->', () => body(locale, dict))
        if (locale === 'en') page.source = html
        else this.emitFile({ type: 'asset', fileName: `${localePath(locale).slice(1)}index.html`, source: html })
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(origin) })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
      })
    },
  }
}

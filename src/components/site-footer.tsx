import { usePreferences } from '@/preferences/context'

const SOURCES = [
  { label: 'NYSE Extended-Hours FAQ', href: 'https://www.nyse.com/publicdocs/nyse/NYSE_Extended_Hours_Trading_FAQ.pdf' },
  { label: 'NYSE Extended Trading Hours', href: 'https://www.nyse.com/trade/equities/extended-hours-trading' },
]

export function SiteFooter() {
  const { dict } = usePreferences()
  return (
    <footer className="space-y-2.5 border-t border-border pt-6 text-[0.8125rem] leading-relaxed text-muted-foreground">
      <p>{dict.footer.basis}</p>
      <p>{dict.footer.disclaimer}</p>
      <p>
        {dict.footer.sources}:{' '}
        {SOURCES.map((source, i) => (
          <span key={source.href}>
            {i > 0 && ' · '}
            <a href={source.href} rel="noreferrer" target="_blank" className="underline underline-offset-4 hover:text-foreground">
              {source.label}
            </a>
          </span>
        ))}
      </p>
    </footer>
  )
}

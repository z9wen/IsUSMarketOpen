import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** A ruled block of the page: its title in the left column, its content in the right. */
export function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn('grid gap-x-10 gap-y-5 border-t border-border pt-6 lg:grid-cols-[11rem_1fr]', className)}>
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** Rows separated by hairlines. */
export function RowList({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-border [&>li:first-child]:pt-0 [&>li:last-child]:pb-0">{children}</ul>
}

import { Link } from 'react-router-dom'
import { ArrowUpRight, Link2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { RelatedLink } from '@/features/shared/linked-workflow'
import { cn } from '@/lib/utils'

interface RelatedRecordsCardProps {
  title?: string
  description?: string
  links: RelatedLink[]
  className?: string
}

export function RelatedRecordsCard({
  title = 'Linked records',
  description = 'Navigate the connected procurement workflow for this record.',
  links,
  className,
}: RelatedRecordsCardProps) {
  return (
    <Card className={cn('min-w-0 overflow-hidden', className)}>
      <CardHeader className="border-b border-border/80 bg-muted/40 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="rounded-xl bg-teal p-2 text-white shadow-sm">
            <Link2 className="size-4" aria-hidden />
          </span>
          {title}
        </CardTitle>
        {description ? <p className="mt-1 text-xs text-text-secondary">{description}</p> : null}
      </CardHeader>
      <CardContent className="space-y-2 p-4 sm:p-5">
        {links.map((link) => (
          <Link
            key={`${link.label}-${link.to}`}
            to={link.to}
            className="group flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-app-bg/70 px-3 py-2.5 transition hover:border-teal/40 hover:bg-teal-soft/50"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                {link.label}
              </p>
              <p className="truncate text-sm font-semibold text-navy group-hover:text-teal-hover">
                {link.value}
              </p>
              {link.hint ? <p className="text-xs text-text-secondary">{link.hint}</p> : null}
            </div>
            <ArrowUpRight
              className="size-4 shrink-0 text-text-secondary group-hover:text-teal"
              aria-hidden
            />
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}

export function RecordRefLink({
  reference,
  to,
  className,
}: {
  reference: string
  to?: string
  className?: string
}) {
  if (!to) {
    return <span className={className}>{reference}</span>
  }
  return (
    <Link
      to={to}
      className={cn('font-semibold text-teal-hover hover:text-teal hover:underline', className)}
    >
      {reference}
    </Link>
  )
}

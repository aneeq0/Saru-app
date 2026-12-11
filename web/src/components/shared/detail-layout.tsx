import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function DetailHero({
  eyebrow,
  title,
  description,
  status,
  metrics,
  actions,
  className,
}: {
  eyebrow?: string
  title: string
  description?: string
  status?: string
  metrics?: Array<{ label: string; value: string }>
  actions?: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'relative overflow-hidden rounded-2xl border border-navy/10 bg-navy text-white shadow-[0_18px_40px_rgba(10,25,41,0.16)]',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        aria-hidden
        style={{
          background:
            'radial-gradient(ellipse 55% 80% at 0% 0%, rgba(10,143,130,0.34), transparent 55%), radial-gradient(ellipse 40% 55% at 100% 100%, rgba(31,75,122,0.32), transparent 50%)',
        }}
      />
      <div className="relative flex flex-col gap-5 p-5 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                {eyebrow}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {title}
              </h1>
              {status ? <StatusBadge status={status} /> : null}
            </div>
            {description ? <p className="max-w-2xl text-sm text-white/70">{description}</p> : null}
          </div>
          {actions ? (
            <div className="flex w-full shrink-0 flex-wrap gap-2 lg:w-auto lg:justify-end">
              {actions}
            </div>
          ) : null}
        </div>
        {metrics?.length ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-sm"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wide text-white/55">
                  {metric.label}
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-white">{metric.value}</p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}

export function DetailSection({
  icon: Icon,
  title,
  description,
  children,
  className,
  actions,
}: {
  icon?: LucideIcon
  title: string
  description?: string
  children: ReactNode
  className?: string
  actions?: ReactNode
}) {
  return (
    <Card className={cn('min-w-0 overflow-hidden', className)}>
      <CardHeader className="border-b border-border/80 bg-muted/40 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {Icon ? (
              <div className="rounded-xl bg-navy p-2 text-white shadow-sm">
                <Icon className="size-4" aria-hidden />
              </div>
            ) : null}
            <div>
              <CardTitle className="text-base">{title}</CardTitle>
              {description ? (
                <p className="mt-1 text-xs text-text-secondary">{description}</p>
              ) : null}
            </div>
          </div>
          {actions}
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5">{children}</CardContent>
    </Card>
  )
}

export function InfoTile({
  label,
  value,
  className,
  children,
}: {
  label: string
  value?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <div className={cn('rounded-xl border border-border/80 bg-app-bg/70 px-3 py-2.5', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">{label}</p>
      <div className="mt-1 text-sm font-semibold text-navy">
        {children ?? (value == null || value === '' ? '—' : value)}
      </div>
    </div>
  )
}

export function InfoTileGrid({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={cn('grid gap-3 sm:grid-cols-2', className)}>{children}</div>
}

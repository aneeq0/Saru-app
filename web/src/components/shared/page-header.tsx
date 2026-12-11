import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: string
  eyebrow?: string
  actions?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'mb-4 overflow-hidden rounded-2xl border border-navy/10 bg-gradient-to-br from-white via-white to-teal/5 shadow-[0_10px_28px_rgba(10,25,41,0.06)] sm:mb-6',
        className,
      )}
    >
      <div className="flex flex-col gap-3 border-l-4 border-teal px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-5 sm:py-5">
        <div className="min-w-0 space-y-1">
          {eyebrow ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="font-display text-xl font-semibold tracking-tight text-navy sm:text-2xl">
            {title}
          </h1>
          {description ? (
            <p className="max-w-3xl text-sm leading-relaxed text-text-secondary">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  )
}

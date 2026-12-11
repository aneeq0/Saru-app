import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { DashboardKpi } from '../types'

export interface KpiAction extends DashboardKpi {
  href?: string
  onClick?: () => void
  active?: boolean
}

export function KpiActionGrid({ items }: { items: KpiAction[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((kpi) => {
        const className = `h-full text-left transition ${
          kpi.active ? 'ring-2 ring-navy/40' : 'hover:border-navy/30'
        }`
        const body = (
          <>
            <CardHeader className="p-3 pb-1 sm:p-6 sm:pb-2">
              <CardTitle className="text-xs font-medium leading-snug text-text-secondary sm:text-sm">
                {kpi.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 sm:p-6 sm:pt-0">
              <p className="text-lg font-semibold text-navy sm:text-2xl">{kpi.formattedValue}</p>
              {kpi.hint ? <p className="mt-1 text-[11px] text-text-secondary sm:text-xs">{kpi.hint}</p> : null}
            </CardContent>
          </>
        )

        if (kpi.href) {
          return (
            <Link key={kpi.id} to={kpi.href} className="block">
              <Card className={className}>{body}</Card>
            </Link>
          )
        }

        return (
          <button key={kpi.id} type="button" className="block w-full" onClick={kpi.onClick}>
            <Card className={className}>{body}</Card>
          </button>
        )
      })}
    </div>
  )
}

export function formatKpi(id: string, label: string, value: number, hint?: string): DashboardKpi {
  return {
    id,
    label,
    value,
    formattedValue: Number.isInteger(value)
      ? value.toLocaleString('en-PK')
      : value.toLocaleString('en-PK', { maximumFractionDigits: 1 }),
    hint,
  }
}

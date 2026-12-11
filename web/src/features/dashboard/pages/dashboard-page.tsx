import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  Gavel,
  PackageCheck,
  Radio,
  Truck,
} from 'lucide-react'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { StatusBadge } from '@/components/shared/status-badge'
import {
  DeliveryStatusChart,
  InventoryBreakdownChart,
  ProcurementTrendChart,
  TenderPipelineChart,
} from '@/features/dashboard/components/dashboard-charts'
import { DashboardFilters } from '@/features/dashboard/components/dashboard-filters'
import { RecordRefLink } from '@/components/shared/related-records-card'
import { useDashboard } from '@/features/dashboard/hooks/use-dashboard'
import { useAuth } from '@/features/auth/hooks/use-auth'
import {
  DEFAULT_PRODUCT_OPTIONS,
  DEFAULT_PURCHASE_ORDER_OPTIONS,
  DEFAULT_SUPPLIER_OPTIONS,
  DEFAULT_TENDER_OPTIONS,
} from '@/features/shared/data-filter'
import { LINKED, resolveReferencePath } from '@/features/shared/linked-workflow'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DashboardChartPoint, DashboardFilterState, DashboardKpi, DashboardSection } from '../types'

const WORKFLOW_LINKS = [
  { label: 'Tender', ...LINKED.tender, value: LINKED.tender.number },
  { label: 'CDR', ...LINKED.cdr, value: LINKED.cdr.number },
  { label: 'PO', ...LINKED.purchaseOrder, value: LINKED.purchaseOrder.number },
  { label: 'LC', ...LINKED.letterOfCredit, value: LINKED.letterOfCredit.number },
  { label: 'Shipment', ...LINKED.shipment, value: LINKED.shipment.number },
  { label: 'Stock', path: LINKED.stockInHand.path, value: 'In-hand' },
  { label: 'Delivery', ...LINKED.delivery, value: LINKED.delivery.number },
] as const

const SECTION_META = {
  tender: {
    title: 'Tender dashboard',
    href: '/dashboard/tenders',
    icon: Gavel,
    accent: 'from-[#0A1929] to-[#0A4F48]',
    ring: 'ring-navy/20',
  },
  stock: {
    title: 'Stock dashboard',
    href: '/dashboard/stock',
    icon: PackageCheck,
    accent: 'from-[#0A8F82] to-[#065F58]',
    ring: 'ring-teal/25',
  },
  delivery: {
    title: 'Delivery dashboard',
    href: '/dashboard/deliveries',
    icon: Truck,
    accent: 'from-[#1F4B7A] to-[#0A1929]',
    ring: 'ring-info/20',
  },
} as const

function kpiValue(section: DashboardSection | undefined, id: string) {
  return section?.kpis.find((k) => k.id === id)?.value ?? 0
}

function toChartPoints(
  section: DashboardSection | undefined,
  ids: string[],
): DashboardChartPoint[] {
  if (!section) return []
  return ids
    .map((id) => {
      const kpi = section.kpis.find((k) => k.id === id)
      if (!kpi) return null
      return { label: kpi.label.replace(/ tenders| deliveries| stock/gi, ''), value: kpi.value }
    })
    .filter(Boolean) as DashboardChartPoint[]
}

function HighlightMetric({ kpi }: { kpi: DashboardKpi }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur-sm">
      <p className="truncate text-[11px] font-medium uppercase tracking-wide text-white/55">{kpi.label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-white">{kpi.formattedValue}</p>
    </div>
  )
}

function CompactMetricRail({ kpis }: { kpis: DashboardKpi[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-4">
      {kpis.slice(0, 8).map((kpi) => (
        <div
          key={kpi.id}
          className="rounded-xl border border-border/80 bg-white/80 px-3 py-2.5 shadow-[0_4px_16px_rgba(16,42,67,0.04)]"
        >
          <p className="truncate text-[11px] text-text-secondary">{kpi.label}</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-navy">{kpi.formattedValue}</p>
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboard()
  const { user } = useAuth()
  const [filters, setFilters] = useState<DashboardFilterState>({ period: 'all' })

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }, [])

  const charts = useMemo(() => {
    if (!data) {
      return {
        tenderPipeline: [] as DashboardChartPoint[],
        stockBreakdown: [] as DashboardChartPoint[],
        deliveryStatus: [] as DashboardChartPoint[],
        trend: [] as DashboardChartPoint[],
      }
    }
    const sections = data.sections ?? []
    const tender = sections.find((s) => s.id === 'tender')
    const stock = sections.find((s) => s.id === 'stock')
    const delivery = sections.find((s) => s.id === 'delivery')

    const tenderPipeline = toChartPoints(tender, [
      'new-tenders',
      'applied',
      'under-process',
      'accepted',
      'rejected',
      'awarded',
      'pending-decision',
    ])

    const stockBreakdown = [
      { label: 'Available', value: kpiValue(stock, 'available') },
      { label: 'Reserved', value: kpiValue(stock, 'reserved') },
      { label: 'In transit', value: kpiValue(stock, 'in-transit') },
      { label: 'Damaged', value: kpiValue(stock, 'damaged') },
      { label: 'Expired', value: kpiValue(stock, 'expired') },
    ].filter((r) => r.value > 0)

    const deliveryStatus = toChartPoints(delivery, [
      'pending',
      'in-process',
      'partial',
      'completed',
      'delayed',
      'returned',
    ])

    const totalTenders = kpiValue(tender, 'total-tenders')
    const totalDeliveries = kpiValue(delivery, 'total-deliveries')
    const trend = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, index) => ({
      label,
      value: Math.max(1, Math.round((totalTenders * (0.35 + (index % 5) * 0.12)) / 3)),
      secondary: Math.max(0, Math.round((totalDeliveries * (0.4 + (index % 4) * 0.15)) / 2)),
    }))

    return { tenderPipeline, stockBreakdown, deliveryStatus, trend }
  }, [data])

  if (isLoading) {
    return <LoadingSkeleton rows={12} className="p-1" />
  }

  if (isError || !data) {
    return <ErrorState error={error} onRetry={() => void refetch()} />
  }

  const sections = data.sections ?? []
  const tender = sections.find((s) => s.id === 'tender')
  const stock = sections.find((s) => s.id === 'stock')
  const delivery = sections.find((s) => s.id === 'delivery')
  const heroMetrics = [
    tender?.kpis.find((k) => k.id === 'total-tenders'),
    stock?.kpis.find((k) => k.id === 'available'),
    delivery?.kpis.find((k) => k.id === 'pending'),
    stock?.kpis.find((k) => k.id === 'low-stock'),
  ].filter(Boolean) as DashboardKpi[]

  return (
    <div className="dashboard-ops relative min-w-0 space-y-6 pb-4">
      <div className="dash-atmosphere" aria-hidden />

      <section className="dash-rise relative overflow-hidden rounded-2xl border border-white/10 bg-navy text-white shadow-[0_20px_50px_rgba(16,42,67,0.22)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              'radial-gradient(ellipse 60% 80% at 0% 0%, rgba(15,118,110,0.35), transparent 55%), radial-gradient(ellipse 50% 60% at 100% 100%, rgba(61,90,128,0.35), transparent 50%)',
          }}
        />
        <div className="relative space-y-5 p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
                Operations overview
              </p>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {greeting}, {user?.firstName ?? 'there'}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-white/70">{data.summary}</p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white/80">
              <Radio className="size-3.5 text-teal" aria-hidden />
              Live · {formatDateTime(data.generatedAt)}
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {heroMetrics.map((kpi) => (
              <HighlightMetric key={kpi.id} kpi={kpi} />
            ))}
          </div>
        </div>
      </section>

      <section className="dash-rise relative" style={{ animationDelay: '40ms' }}>
        <DashboardFilters
          value={filters}
          onChange={setFilters}
          showTender
          showSupplier
          showProduct
          showPurchaseOrder
          tenderOptions={DEFAULT_TENDER_OPTIONS}
          supplierOptions={DEFAULT_SUPPLIER_OPTIONS}
          productOptions={DEFAULT_PRODUCT_OPTIONS}
          purchaseOrderOptions={DEFAULT_PURCHASE_ORDER_OPTIONS}
          statusOptions={[
            { value: 'active', label: 'Active' },
            { value: 'pending', label: 'Pending' },
            { value: 'completed', label: 'Completed' },
            { value: 'delayed', label: 'Delayed' },
          ]}
        />
      </section>

      <section className="dash-rise grid gap-4 md:grid-cols-3" style={{ animationDelay: '60ms' }}>
        {(['tender', 'stock', 'delivery'] as const).map((id) => {
            const meta = SECTION_META[id]
            const section = sections.find((s) => s.id === id)
            const Icon = meta.icon
            const spotlight = section?.kpis.slice(0, 4) ?? []
            return (
              <Link key={id} to={meta.href} className="group block">
                <article
                  className={cn(
                    'relative h-full overflow-hidden rounded-2xl border border-border/80 bg-white shadow-[0_12px_32px_rgba(16,42,67,0.06)] transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_18px_40px_rgba(16,42,67,0.1)]',
                    meta.ring,
                  )}
                >
                  <div className={cn('h-1.5 w-full bg-gradient-to-r', meta.accent)} />
                  <div className="space-y-4 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className={cn('rounded-xl bg-gradient-to-br p-2.5 text-white shadow-sm', meta.accent)}>
                          <Icon className="size-4" aria-hidden />
                        </div>
                        <div>
                          <h2 className="font-display text-base font-semibold text-navy">{meta.title}</h2>
                          <p className="mt-1 text-xs text-text-secondary">{section?.description}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-teal opacity-0 transition group-hover:opacity-100">
                        Open <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {spotlight.map((kpi) => (
                        <div key={kpi.id} className="rounded-lg bg-muted/50 px-2.5 py-2">
                          <p className="truncate text-[11px] text-text-secondary">{kpi.label}</p>
                          <p className="mt-0.5 text-base font-semibold tabular-nums text-navy">
                            {kpi.formattedValue}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </Link>
            )
          })}
      </section>

      <section className="dash-rise" style={{ animationDelay: '100ms' }}>
        <article className="dash-panel overflow-hidden">
          <header className="border-b border-border/80 px-4 py-3">
            <h3 className="font-display text-[15px] font-semibold text-navy">Linked procurement chain</h3>
            <p className="text-xs text-text-secondary">
              Follow one award from tender through CDR, PO, LC, transit, stock, and delivery.
            </p>
          </header>
          <div className="flex gap-2 overflow-x-auto p-3 table-scroll sm:flex-wrap sm:overflow-visible sm:p-4">
            {WORKFLOW_LINKS.map((step, index) => (
              <div key={step.label} className="flex shrink-0 items-center gap-2">
                {index > 0 ? (
                  <ArrowRight className="hidden size-3.5 shrink-0 text-text-secondary sm:block" aria-hidden />
                ) : null}
                <Link
                  to={step.path}
                  className="min-w-[7.5rem] rounded-lg border border-border/80 bg-muted/30 px-3 py-2 transition hover:border-teal/40 hover:bg-white"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-text-secondary">
                    {step.label}
                  </p>
                  <p className="truncate text-sm font-medium text-navy hover:text-teal">{step.value}</p>
                </Link>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dash-rise grid gap-4 xl:grid-cols-3" style={{ animationDelay: '120ms' }}>
        <div className="xl:col-span-1">
          <TenderPipelineChart data={charts.tenderPipeline} />
        </div>
        <div className="xl:col-span-1">
          <InventoryBreakdownChart
            data={
              charts.stockBreakdown.length
                ? charts.stockBreakdown
                : [{ label: 'Available', value: 1 }]
            }
          />
        </div>
        <div className="xl:col-span-1">
          <DeliveryStatusChart data={charts.deliveryStatus} />
        </div>
      </section>

      <section className="dash-rise grid gap-4 lg:grid-cols-5" style={{ animationDelay: '160ms' }}>
        <div className="lg:col-span-3">
          <ProcurementTrendChart data={charts.trend} />
        </div>
        <div className="space-y-4 lg:col-span-2">
          <article className="dash-panel h-full min-h-[18rem]">
            <header className="flex items-center gap-2 border-b border-border/80 px-4 py-3">
              <CalendarClock className="size-4 text-teal" aria-hidden />
              <h3 className="font-display text-[15px] font-semibold text-navy">Upcoming deadlines</h3>
            </header>
            <div className="space-y-0 divide-y divide-border/70 p-1">
              {data.upcomingDeadlines.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 px-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy">{item.title}</p>
                    <p className="mt-0.5 text-xs">
                      <RecordRefLink
                        reference={item.reference}
                        to={resolveReferencePath(item.reference)}
                        className="text-xs"
                      />
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusBadge status={item.severity ?? 'medium'} />
                    <p className="mt-1 text-[11px] text-text-secondary">{formatDateTime(item.dueDate)}</p>
                  </div>
                </div>
              ))}
              {data.upcomingDeadlines.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-text-secondary">No upcoming deadlines.</p>
              ) : null}
            </div>
          </article>
        </div>
      </section>

      <section className="dash-rise space-y-5" style={{ animationDelay: '200ms' }}>
        {sections.map((section) => {
          const meta = SECTION_META[section.id]
          return (
            <div key={section.id} className="space-y-3">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-navy">{section.title}</h2>
                  <p className="text-sm text-text-secondary">{section.description}</p>
                </div>
                <Link
                  to={meta.href}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm transition hover:border-teal/40 hover:text-teal"
                >
                  Open full dashboard
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
              <CompactMetricRail kpis={section.kpis} />
            </div>
          )
        })}
      </section>

      <section className="dash-rise grid gap-4 lg:grid-cols-2" style={{ animationDelay: '240ms' }}>
        <article className="dash-panel">
          <header className="border-b border-border/80 px-4 py-3">
            <h3 className="font-display text-[15px] font-semibold text-navy">Recent activity</h3>
          </header>
          <div className="divide-y divide-border/70">
            {data.recentActivity.slice(0, 6).map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-navy">
                    {item.actor} · {item.action}
                  </p>
                  <p className="mt-0.5 text-xs capitalize text-text-secondary">{item.module}</p>
                </div>
                <p className="shrink-0 text-[11px] text-text-secondary">{formatDateTime(item.timestamp)}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="dash-panel overflow-hidden">
          <header className="border-b border-border/80 px-4 py-3">
            <h3 className="font-display text-[15px] font-semibold text-navy">Quick navigation</h3>
          </header>
          <div className="grid gap-2 p-4 sm:grid-cols-2">
            {[
              { label: 'Register tender', href: '/tenders/new' },
              { label: 'Create purchase order', href: '/purchase-orders/new' },
              { label: 'CDR records', href: '/cdr' },
              { label: 'Letters of credit', href: '/letters-of-credit' },
              { label: 'Stock in transit', href: '/stock-transit' },
              { label: 'Stock in-hand', href: '/stock-in-hand' },
              { label: 'Deliveries', href: '/deliveries' },
              { label: 'Expenses', href: '/expenses' },
              { label: 'Reports & exports', href: '/reports' },
            ].map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="rounded-xl border border-border/80 bg-muted/30 px-3 py-3 text-sm font-medium text-navy transition hover:border-teal/40 hover:bg-white hover:text-teal"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { ResponsiveRecords } from '@/components/shared/responsive-records'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RecordRefLink } from '@/components/shared/related-records-card'
import { listDeliveries } from '@/features/deliveries/api/deliveries-api'
import { isWithinDateTimeFilter } from '@/features/shared/date-range'
import { LINKED, resolveReferencePath } from '@/features/shared/linked-workflow'
import { formatDateTime } from '@/lib/format'
import { queryKeys } from '@/services/api/query-keys'
import type { Delivery } from '@/types/entities'
import { DashboardFilters } from '../components/dashboard-filters'
import { formatKpi, KpiActionGrid } from '../components/kpi-action-grid'
import type { DashboardFilterState } from '../types'

function isDelayed(d: Delivery) {
  if (['delivered', 'acknowledged', 'cancelled', 'returned'].includes(d.status)) return false
  return new Date(d.scheduledDate) < new Date()
}

function matchesDeliveryFilter(d: Delivery, status?: string) {
  if (!status) return true
  switch (status) {
    case 'pending':
      return d.status === 'scheduled' || d.status === 'preparing'
    case 'in_process':
      return d.status === 'dispatched'
    case 'partial':
      return d.status === 'partially_rejected'
    case 'completed':
      return d.status === 'delivered' || d.status === 'acknowledged'
    case 'delayed':
      return isDelayed(d)
    case 'returned':
      return d.status === 'returned'
    default:
      return d.status === status
  }
}

export default function DeliveryDashboardPage() {
  const [filters, setFilters] = useState<DashboardFilterState>({ period: 'year' })
  const [activeKpi, setActiveKpi] = useState<string | undefined>()

  const query = useQuery({
    queryKey: queryKeys.deliveries.list({ page: 1, pageSize: 100 }),
    queryFn: ({ signal }) => listDeliveries({ page: 1, pageSize: 100 }, signal),
  })

  const deliveries = query.data?.data ?? []

  const periodFiltered = useMemo(
    () =>
      deliveries.filter(
        (d) =>
          isWithinDateTimeFilter(d.scheduledDate, filters) ||
          isWithinDateTimeFilter(d.createdAt, filters),
      ),
    [deliveries, filters],
  )

  const scoped = useMemo(() => {
    let rows = periodFiltered
    if (filters.purchaseOrderId) {
      rows = rows.filter(
        (d) =>
          d.contractNumber === filters.purchaseOrderId ||
          d.deliveryNumber === filters.purchaseOrderId,
      )
    }
    if (filters.status || activeKpi) {
      rows = rows.filter((d) => matchesDeliveryFilter(d, filters.status ?? activeKpi))
    }
    return rows
  }, [periodFiltered, filters, activeKpi])

  const counts = useMemo(() => {
    const base = periodFiltered
    return {
      total: base.length,
      pending: base.filter((d) => d.status === 'scheduled' || d.status === 'preparing').length,
      inProcess: base.filter((d) => d.status === 'dispatched').length,
      partial: base.filter((d) => d.status === 'partially_rejected').length,
      completed: base.filter((d) => d.status === 'delivered' || d.status === 'acknowledged').length,
      delayed: base.filter((d) => isDelayed(d)).length,
      returned: base.filter((d) => d.status === 'returned').length,
    }
  }, [periodFiltered])

  if (query.isLoading) return <LoadingSkeleton rows={10} />
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />

  const setStatus = (status?: string) => {
    setActiveKpi(status)
    setFilters({ ...filters, status })
  }

  const kpis = [
    { ...formatKpi('total', 'Total deliveries', counts.total), onClick: () => setStatus(undefined), active: !activeKpi && !filters.status },
    { ...formatKpi('pending', 'Pending deliveries', counts.pending), onClick: () => setStatus('pending'), active: activeKpi === 'pending' },
    { ...formatKpi('in_process', 'In-process deliveries', counts.inProcess), onClick: () => setStatus('in_process'), active: activeKpi === 'in_process' },
    { ...formatKpi('partial', 'Partially delivered orders', counts.partial), onClick: () => setStatus('partial'), active: activeKpi === 'partial' },
    { ...formatKpi('completed', 'Completed deliveries', counts.completed), onClick: () => setStatus('completed'), active: activeKpi === 'completed' },
    { ...formatKpi('delayed', 'Delayed deliveries', counts.delayed), onClick: () => setStatus('delayed'), active: activeKpi === 'delayed' },
    { ...formatKpi('returned', 'Returned deliveries', counts.returned), onClick: () => setStatus('returned'), active: activeKpi === 'returned' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery dashboard"
        description="Pending, in-process, partial, completed, delayed, and returned deliveries."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/purchase-orders">Purchase orders</Link>
            </Button>
            <Button asChild>
              <Link to="/deliveries">All deliveries</Link>
            </Button>
          </div>
        }
      />

      <DashboardFilters
        value={filters}
        onChange={(next) => {
          setFilters(next)
          setActiveKpi(next.status)
        }}
        showPurchaseOrder
        showSupplier
        purchaseOrderOptions={[
          ...new Set(deliveries.map((d) => d.contractNumber).filter(Boolean)),
        ].map((value) => ({ value: String(value), label: String(value) }))}
        supplierOptions={[
          ...new Set(deliveries.map((d) => d.departmentName).filter(Boolean)),
        ].map((value) => ({ value: String(value), label: String(value) }))}
        statusOptions={[
          { value: 'pending', label: 'Pending' },
          { value: 'in_process', label: 'In-process' },
          { value: 'partial', label: 'Partially delivered' },
          { value: 'completed', label: 'Completed' },
          { value: 'delayed', label: 'Delayed' },
          { value: 'returned', label: 'Returned' },
        ]}
      />

      <KpiActionGrid items={kpis} />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Related options</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <Link className="text-navy hover:underline" to="/deliveries">Supplies & deliveries</Link>
            <Link className="text-navy hover:underline" to="/purchase-orders">Linked purchase orders</Link>
            <Link className="text-navy hover:underline" to="/stock-in-hand">Goods receipt / stock</Link>
            <Link className="text-navy hover:underline" to="/documents">Delivery documents (GRN, challan)</Link>
            <Link className="text-navy hover:underline" to="/expenses">Transport & delivery expenses</Link>
            <Link className="text-navy hover:underline" to="/reports">Delivery performance reports</Link>
          </CardContent>
        </Card>
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Delivery records {filters.status || activeKpi ? '(filtered)' : ''} · {scoped.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ResponsiveRecords
              items={scoped}
              getKey={(d) => d.id}
              emptyMessage="No deliveries match the selected filters."
              columns={[
                {
                  header: 'Delivery',
                  cell: (d) => (
                    <Link className="font-medium text-navy hover:underline" to={`/deliveries/${d.id}`}>
                      {d.deliveryNumber}
                    </Link>
                  ),
                },
                {
                  header: 'Reference',
                  cell: (d) =>
                    d.id === LINKED.delivery.id ? (
                      <RecordRefLink
                        reference={LINKED.purchaseOrder.number}
                        to={LINKED.purchaseOrder.path}
                      />
                    ) : (
                      <RecordRefLink
                        reference={d.contractNumber}
                        to={resolveReferencePath(d.contractNumber)}
                      />
                    ),
                },
                { header: 'Destination', cell: (d) => d.destination },
                {
                  header: 'Status',
                  cell: (d) => (
                    <StatusBadge
                      status={isDelayed(d) && d.status !== 'delivered' ? 'delayed' : d.status}
                    />
                  ),
                },
                {
                  header: 'Scheduled',
                  cell: (d) => formatDateTime(d.scheduledDate),
                },
                { header: 'Items', cell: (d) => d.itemCount },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

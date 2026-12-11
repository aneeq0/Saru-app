import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { ResponsiveRecords } from '@/components/shared/responsive-records'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { isWithinDateTimeFilter } from '@/features/shared/date-range'
import { listTenders } from '@/features/tenders/api/tenders-api'
import { formatDateTime } from '@/lib/format'
import { queryKeys } from '@/services/api/query-keys'
import type { Tender } from '@/types/entities'
import { DashboardFilters } from '../components/dashboard-filters'
import { formatKpi, KpiActionGrid } from '../components/kpi-action-grid'
import type { DashboardFilterState } from '../types'

function matchesStatusFilter(tender: Tender, status?: string) {
  if (!status) return true
  const stage = tender.stage
  switch (status) {
    case 'new':
      return stage === 'identified'
    case 'applied':
      return stage === 'preparing' || stage === 'submitted'
    case 'under_process':
      return stage === 'under_review'
    case 'accepted':
      return stage === 'awarded' || stage === 'partially_awarded'
    case 'rejected':
      return stage === 'rejected'
    case 'awarded':
      return stage === 'awarded' || stage === 'partially_awarded'
    case 'non_awarded':
      return stage === 'rejected' || stage === 'closed' || stage === 'cancelled'
    case 'pending_decision':
      return stage === 'submitted' || stage === 'under_review'
    case 'upcoming_deadline':
      return new Date(tender.submissionDeadline) >= new Date()
    case 'completed':
      return stage === 'closed' || stage === 'awarded' || stage === 'partially_awarded'
    default:
      return stage === status
  }
}

export default function TenderDashboardPage() {
  const [filters, setFilters] = useState<DashboardFilterState>({ period: 'year' })
  const [activeKpi, setActiveKpi] = useState<string | undefined>()

  const query = useQuery({
    queryKey: queryKeys.tenders.list({ page: 1, pageSize: 100 }),
    queryFn: ({ signal }) => listTenders({ page: 1, pageSize: 100 }, signal),
  })

  const tenders = query.data?.data ?? []

  const periodFiltered = useMemo(
    () =>
      tenders.filter(
        (t) =>
          isWithinDateTimeFilter(t.submissionDeadline, filters) ||
          isWithinDateTimeFilter(t.createdAt, filters),
      ),
    [tenders, filters],
  )

  const scoped = useMemo(() => {
    let rows = periodFiltered
    if (filters.tenderId) rows = rows.filter((t) => t.id === filters.tenderId)
    if (filters.status || activeKpi) {
      rows = rows.filter((t) => matchesStatusFilter(t, filters.status ?? activeKpi))
    }
    return rows
  }, [periodFiltered, filters, activeKpi])

  const counts = useMemo(() => {
    const base = periodFiltered
    const upcoming = base.filter((t) => new Date(t.submissionDeadline) >= new Date())
    return {
      total: base.length,
      new: base.filter((t) => t.stage === 'identified').length,
      applied: base.filter((t) => t.stage === 'preparing' || t.stage === 'submitted').length,
      underProcess: base.filter((t) => t.stage === 'under_review').length,
      accepted: base.filter((t) => t.stage === 'awarded' || t.stage === 'partially_awarded').length,
      rejected: base.filter((t) => t.stage === 'rejected').length,
      awarded: base.filter((t) => t.stage === 'awarded' || t.stage === 'partially_awarded').length,
      nonAwarded: base.filter((t) => ['rejected', 'closed', 'cancelled'].includes(t.stage)).length,
      pending: base.filter((t) => t.stage === 'submitted' || t.stage === 'under_review').length,
      upcoming: upcoming.length,
      completed: base.filter((t) => ['closed', 'awarded', 'partially_awarded'].includes(t.stage)).length,
    }
  }, [periodFiltered])

  if (query.isLoading) return <LoadingSkeleton rows={10} />
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />

  const kpis = [
    { ...formatKpi('total', 'Total tenders', counts.total), onClick: () => { setActiveKpi(undefined); setFilters({ ...filters, status: undefined }) }, active: !activeKpi && !filters.status },
    { ...formatKpi('new', 'New tenders', counts.new, 'Identified'), onClick: () => { setActiveKpi('new'); setFilters({ ...filters, status: 'new' }) }, active: activeKpi === 'new' },
    { ...formatKpi('applied', 'Applied tenders', counts.applied, 'Preparing / submitted'), onClick: () => { setActiveKpi('applied'); setFilters({ ...filters, status: 'applied' }) }, active: activeKpi === 'applied' },
    { ...formatKpi('under_process', 'Under-process', counts.underProcess), onClick: () => { setActiveKpi('under_process'); setFilters({ ...filters, status: 'under_process' }) }, active: activeKpi === 'under_process' },
    { ...formatKpi('accepted', 'Accepted tenders', counts.accepted), onClick: () => { setActiveKpi('accepted'); setFilters({ ...filters, status: 'accepted' }) }, active: activeKpi === 'accepted' },
    { ...formatKpi('rejected', 'Rejected tenders', counts.rejected), onClick: () => { setActiveKpi('rejected'); setFilters({ ...filters, status: 'rejected' }) }, active: activeKpi === 'rejected' },
    { ...formatKpi('awarded', 'Awarded tenders', counts.awarded), onClick: () => { setActiveKpi('awarded'); setFilters({ ...filters, status: 'awarded' }) }, active: activeKpi === 'awarded' },
    { ...formatKpi('non_awarded', 'Non-awarded tenders', counts.nonAwarded), onClick: () => { setActiveKpi('non_awarded'); setFilters({ ...filters, status: 'non_awarded' }) }, active: activeKpi === 'non_awarded' },
    { ...formatKpi('pending_decision', 'Pending tender decisions', counts.pending), onClick: () => { setActiveKpi('pending_decision'); setFilters({ ...filters, status: 'pending_decision' }) }, active: activeKpi === 'pending_decision' },
    { ...formatKpi('upcoming_deadline', 'Upcoming tender deadlines', counts.upcoming), onClick: () => { setActiveKpi('upcoming_deadline'); setFilters({ ...filters, status: 'upcoming_deadline' }) }, active: activeKpi === 'upcoming_deadline' },
    { ...formatKpi('completed', 'Tender completion status', counts.completed, 'Awarded / closed'), onClick: () => { setActiveKpi('completed'); setFilters({ ...filters, status: 'completed' }) }, active: activeKpi === 'completed' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tender dashboard"
        description="Total, applied, evaluation, award, and deadline status across all tenders."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/tenders">All tenders</Link>
            </Button>
            <Button asChild>
              <Link to="/tenders/new">
                <Plus className="mr-2 h-4 w-4" />
                Register tender
              </Link>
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
        showTender
        tenderOptions={tenders.map((t) => ({ value: t.id, label: t.tenderNumber }))}
        statusOptions={[
          { value: 'new', label: 'New' },
          { value: 'applied', label: 'Applied' },
          { value: 'under_process', label: 'Under-process' },
          { value: 'accepted', label: 'Accepted' },
          { value: 'rejected', label: 'Rejected' },
          { value: 'awarded', label: 'Awarded' },
          { value: 'non_awarded', label: 'Non-awarded' },
          { value: 'pending_decision', label: 'Pending decision' },
          { value: 'upcoming_deadline', label: 'Upcoming deadline' },
          { value: 'completed', label: 'Completed' },
        ]}
      />

      <KpiActionGrid items={kpis} />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Related options</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <Link className="text-navy hover:underline" to="/cdr">CDR management</Link>
            <Link className="text-navy hover:underline" to="/purchase-orders">Generate purchase order</Link>
            <Link className="text-navy hover:underline" to="/expenses">Tender / CDR expenses</Link>
            <Link className="text-navy hover:underline" to="/documents">Tender documents</Link>
            <Link className="text-navy hover:underline" to="/reports">Tender reports</Link>
          </CardContent>
        </Card>
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Tender records {filters.status || activeKpi ? `(filtered)` : ''} · {scoped.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ResponsiveRecords
              items={scoped}
              getKey={(t) => t.id}
              emptyMessage="No tenders match the selected filters."
              columns={[
                {
                  header: 'Reference',
                  cell: (t) => (
                    <Link className="font-medium text-navy hover:underline" to={`/tenders/${t.id}`}>
                      {t.tenderNumber}
                    </Link>
                  ),
                },
                { header: 'Title', cell: (t) => t.title },
                {
                  header: 'Status',
                  cell: (t) => <StatusBadge status={t.stage} />,
                },
                {
                  header: 'Deadline',
                  cell: (t) => formatDateTime(t.submissionDeadline),
                },
                {
                  header: 'Value',
                  cell: (t) =>
                    t.estimatedValue != null
                      ? `${t.currency} ${t.estimatedValue.toLocaleString('en-PK')}`
                      : '—',
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

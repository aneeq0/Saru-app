import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { RecordRefLink } from '@/components/shared/related-records-card'
import { ResponsiveRecords } from '@/components/shared/responsive-records'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DEFAULT_TENDER_OPTIONS } from '@/features/shared/data-filter'
import { LINKED } from '@/features/shared/linked-workflow'
import { useDataFilter } from '@/hooks/use-data-filter'
import { useDateTimeFilter } from '@/hooks/use-date-time-filter'

const DEMO_ROWS = [
  {
    id: LINKED.cdr.id,
    number: LINKED.cdr.number,
    bank: 'Habib Bank',
    tenderRef: LINKED.tender.number,
    tenderPath: LINKED.tender.path,
    amount: 'PKR 500,000',
    status: 'Submitted',
    expiry: '2026-06-30',
    createdAt: '2026-03-01T09:15:00',
  },
  {
    id: 'cdr-2',
    number: 'CDR-UBL-22019',
    bank: 'UBL',
    tenderRef: 'TND-JPMC-2025-024',
    tenderPath: '/tenders?q=TND-JPMC-2025-024',
    amount: 'PKR 250,000',
    status: 'Refunded',
    expiry: '2026-05-15',
    createdAt: '2026-02-18T16:40:00',
  },
]

const STATUS_OPTIONS = [
  { value: 'Submitted', label: 'Submitted' },
  { value: 'Verified', label: 'Verified' },
  { value: 'Refunded', label: 'Refunded' },
  { value: 'Released', label: 'Released' },
]

export default function CdrListPage() {
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()
  const rows = useMemo(() => {
    const byDate = filterByDate(DEMO_ROWS, (row) => [row.createdAt, row.expiry])
    return filterByData(byDate, (row) => ({
      tender: row.tenderRef,
      status: row.status,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  return (
    <div className="space-y-6">
      <PageHeader
        title="CDR Management"
        description="Call Deposit Receipts for tender participation — issue, submit, verify, release, and refund."
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/cdr/new">
              <Plus className="mr-2 h-4 w-4" />
              Create CDR
            </Link>
          </Button>
        }
      />
      <DateTimeFilterBar value={dateFilter} onChange={setDateFilter} />
      <DataFilterBar
        value={dataFilter}
        onChange={setDataFilter}
        showTender
        tenderOptions={DEFAULT_TENDER_OPTIONS}
        statusOptions={STATUS_OPTIONS}
      />
      <Card className="min-w-0">
        <CardContent className="p-0">
          <ResponsiveRecords
            items={rows}
            getKey={(row) => row.id}
            emptyMessage="No CDR records match the selected filters."
            columns={[
              {
                header: 'Reference',
                cell: (row) => (
                  <Link className="font-medium text-navy hover:underline" to={`/cdr/${row.id}`}>
                    {row.number}
                  </Link>
                ),
              },
              { header: 'Bank', cell: (row) => row.bank },
              {
                header: 'Tender',
                cell: (row) => <RecordRefLink reference={row.tenderRef} to={row.tenderPath} />,
              },
              { header: 'Amount', cell: (row) => row.amount },
              {
                header: 'Status',
                cell: (row) => <StatusBadge status={row.status} />,
              },
              { header: 'Expiry', cell: (row) => row.expiry },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}

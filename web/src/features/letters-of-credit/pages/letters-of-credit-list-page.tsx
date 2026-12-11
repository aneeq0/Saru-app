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
import {
  DEFAULT_PURCHASE_ORDER_OPTIONS,
  DEFAULT_SUPPLIER_OPTIONS,
} from '@/features/shared/data-filter'
import { LINKED } from '@/features/shared/linked-workflow'
import { useDataFilter } from '@/hooks/use-data-filter'
import { useDateTimeFilter } from '@/hooks/use-date-time-filter'

const DEMO_ROWS = [
  {
    id: LINKED.letterOfCredit.id,
    number: LINKED.letterOfCredit.number,
    bank: 'MCB Bank',
    poNumber: LINKED.purchaseOrder.number,
    poPath: LINKED.purchaseOrder.path,
    supplier: LINKED.supplier.name,
    amount: 'USD 48,500',
    status: 'Active',
    expiry: '2026-05-31',
    createdAt: '2026-03-15T11:00:00',
  },
]

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Issued', label: 'Issued' },
  { value: 'Payment pending', label: 'Payment pending' },
  { value: 'Closed', label: 'Closed' },
]

export default function LettersOfCreditListPage() {
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()
  const rows = useMemo(() => {
    const byDate = filterByDate(DEMO_ROWS, (row) => [row.expiry, row.createdAt])
    return filterByData(byDate, (row) => ({
      purchaseOrder: row.poNumber,
      supplier: row.supplier,
      status: row.status,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Letters of Credit"
        description="Manage LC issuance, document submission, bank review, and payment status for inbound shipments."
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/letters-of-credit/new">
              <Plus className="mr-2 h-4 w-4" />
              Create LC
            </Link>
          </Button>
        }
      />
      <DateTimeFilterBar value={dateFilter} onChange={setDateFilter} />
      <DataFilterBar
        value={dataFilter}
        onChange={setDataFilter}
        showSupplier
        showPurchaseOrder
        supplierOptions={DEFAULT_SUPPLIER_OPTIONS}
        purchaseOrderOptions={DEFAULT_PURCHASE_ORDER_OPTIONS}
        statusOptions={STATUS_OPTIONS}
      />
      <Card className="min-w-0">
        <CardContent className="p-0">
          <ResponsiveRecords
            items={rows}
            getKey={(row) => row.id}
            emptyMessage="No letters of credit match the selected filters."
            columns={[
              {
                header: 'LC reference',
                cell: (row) => (
                  <Link
                    className="font-medium text-navy hover:underline"
                    to={`/letters-of-credit/${row.id}`}
                  >
                    {row.number}
                  </Link>
                ),
              },
              { header: 'Bank', cell: (row) => row.bank },
              {
                header: 'Purchase order',
                cell: (row) => <RecordRefLink reference={row.poNumber} to={row.poPath} />,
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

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
  DEFAULT_TENDER_OPTIONS,
} from '@/features/shared/data-filter'
import { LINKED, resolveReferencePath } from '@/features/shared/linked-workflow'
import { useDataFilter } from '@/hooks/use-data-filter'
import { useDateTimeFilter } from '@/hooks/use-date-time-filter'

const DEMO_ROWS = [
  {
    id: 'exp-1',
    number: 'EXP-2026-0041',
    category: 'Tender fees',
    relatedRef: LINKED.tender.number,
    amount: 'PKR 25,000',
    status: 'Paid',
    date: '2026-03-02',
  },
  {
    id: 'exp-2',
    number: 'EXP-2026-0042',
    category: 'CDR charges',
    relatedRef: LINKED.cdr.number,
    amount: 'PKR 12,500',
    status: 'Pending approval',
    date: '2026-03-08',
  },
  {
    id: 'exp-3',
    number: 'EXP-2026-0043',
    category: 'Transportation expenses',
    relatedRef: LINKED.purchaseOrder.number,
    amount: 'PKR 85,000',
    status: 'Approved',
    date: '2026-03-12',
  },
]

const STATUS_OPTIONS = [
  { value: 'Paid', label: 'Paid' },
  { value: 'Pending approval', label: 'Pending approval' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Unpaid', label: 'Unpaid' },
]

export default function ExpensesListPage() {
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()
  const rows = useMemo(() => {
    const byDate = filterByDate(DEMO_ROWS, (row) => row.date)
    return filterByData(byDate, (row) => ({
      tender: row.relatedRef,
      purchaseOrder: row.relatedRef,
      status: row.status,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        description="Track tender, CDR, transport, warehouse, and operational expenses."
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/expenses/new">
              <Plus className="mr-2 h-4 w-4" />
              Add expense
            </Link>
          </Button>
        }
      />
      <DateTimeFilterBar value={dateFilter} onChange={setDateFilter} />
      <DataFilterBar
        value={dataFilter}
        onChange={setDataFilter}
        showTender
        showSupplier
        showPurchaseOrder
        tenderOptions={DEFAULT_TENDER_OPTIONS}
        supplierOptions={DEFAULT_SUPPLIER_OPTIONS}
        purchaseOrderOptions={DEFAULT_PURCHASE_ORDER_OPTIONS}
        statusOptions={STATUS_OPTIONS}
      />
      <Card className="min-w-0">
        <CardContent className="p-0">
          <ResponsiveRecords
            items={rows}
            getKey={(row) => row.id}
            emptyMessage="No expenses match the selected filters."
            columns={[
              {
                header: 'Reference',
                cell: (row) => (
                  <Link className="font-medium text-navy hover:underline" to={`/expenses/${row.id}`}>
                    {row.number}
                  </Link>
                ),
              },
              { header: 'Category', cell: (row) => row.category },
              {
                header: 'Related to',
                cell: (row) => (
                  <RecordRefLink
                    reference={row.relatedRef}
                    to={resolveReferencePath(row.relatedRef)}
                  />
                ),
              },
              { header: 'Amount', cell: (row) => row.amount },
              {
                header: 'Status',
                cell: (row) => <StatusBadge status={row.status} />,
              },
              { header: 'Date', cell: (row) => row.date },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}

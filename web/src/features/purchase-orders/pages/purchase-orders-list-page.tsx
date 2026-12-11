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
    id: LINKED.purchaseOrder.id,
    number: LINKED.purchaseOrder.number,
    supplier: LINKED.supplier.name,
    supplierPath: LINKED.supplier.path,
    tenderRef: LINKED.tender.number,
    status: 'Issued',
    total: 'PKR 4,250,000',
    expectedDelivery: '2026-04-18',
    createdAt: '2026-03-10T10:00:00',
  },
  {
    id: 'po-2',
    number: 'PO-2026-0002',
    supplier: 'Emirates Health Trading',
    supplierPath: '/suppliers/sup-002',
    tenderRef: 'TND-JPMC-2025-024',
    status: 'Pending approval',
    total: 'PKR 1,180,000',
    expectedDelivery: '2026-05-02',
    createdAt: '2026-03-22T14:30:00',
  },
]

const STATUS_OPTIONS = [
  { value: 'Issued', label: 'Issued' },
  { value: 'Pending approval', label: 'Pending approval' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Completed', label: 'Completed' },
]

export default function PurchaseOrdersListPage() {
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()
  const rows = useMemo(() => {
    const byDate = filterByDate(DEMO_ROWS, (row) => [row.createdAt, row.expectedDelivery])
    return filterByData(byDate, (row) => ({
      tender: row.tenderRef,
      supplier: row.supplier,
      purchaseOrder: row.number,
      status: row.status,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Orders"
        description="Create, approve, issue, and track purchase orders linked to tenders and suppliers."
        actions={
          <Button asChild className="w-full sm:w-auto">
            <Link to="/purchase-orders/new">
              <Plus className="mr-2 h-4 w-4" />
              Create purchase order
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
            emptyMessage="No purchase orders match the selected filters."
            columns={[
              {
                header: 'PO number',
                cell: (row) => (
                  <Link className="font-medium text-navy hover:underline" to={`/purchase-orders/${row.id}`}>
                    {row.number}
                  </Link>
                ),
              },
              {
                header: 'Supplier',
                cell: (row) => <RecordRefLink reference={row.supplier} to={row.supplierPath} />,
              },
              {
                header: 'Tender',
                cell: (row) => (
                  <RecordRefLink
                    reference={row.tenderRef}
                    to={
                      row.tenderRef === LINKED.tender.number
                        ? LINKED.tender.path
                        : resolveReferencePath(row.tenderRef) ?? `/tenders?q=${row.tenderRef}`
                    }
                  />
                ),
              },
              {
                header: 'Status',
                cell: (row) => <StatusBadge status={row.status} />,
              },
              { header: 'Total', cell: (row) => row.total },
              { header: 'Expected delivery', cell: (row) => row.expectedDelivery },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}

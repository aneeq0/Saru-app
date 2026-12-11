import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { RecordRefLink } from '@/components/shared/related-records-card'
import { ResponsiveRecords } from '@/components/shared/responsive-records'
import { StatusBadge } from '@/components/shared/status-badge'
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
    id: LINKED.shipment.id,
    number: LINKED.shipment.number,
    poNumber: LINKED.purchaseOrder.number,
    poPath: LINKED.purchaseOrder.path,
    supplier: LINKED.supplier.name,
    supplierPath: LINKED.supplier.path,
    status: 'In transit',
    eta: '2026-04-12',
    location: 'Port Qasim',
  },
  {
    id: 'shp-2',
    number: 'SHP-2026-009',
    poNumber: 'PO-2026-0002',
    poPath: '/purchase-orders/po-2',
    supplier: 'Emirates Health Trading',
    supplierPath: '/suppliers/sup-002',
    status: 'Under customs clearance',
    eta: '2026-04-05',
    location: 'Karachi Customs',
  },
]

const STATUS_OPTIONS = [
  { value: 'In transit', label: 'In transit' },
  { value: 'Under customs clearance', label: 'Under customs clearance' },
  { value: 'Arrived at port', label: 'Arrived at port' },
  { value: 'Received at warehouse', label: 'Received at warehouse' },
]

export default function StockTransitListPage() {
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()
  const rows = useMemo(() => {
    const byDate = filterByDate(DEMO_ROWS, (row) => row.eta)
    return filterByData(byDate, (row) => ({
      supplier: row.supplier,
      purchaseOrder: row.poNumber,
      status: row.status,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock in Transit"
        description="Track shipments, customs clearance, and inbound stock linked to purchase orders and LCs."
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
            emptyMessage="No shipments match the selected filters."
            columns={[
              {
                header: 'Shipment',
                cell: (row) => (
                  <Link className="font-medium text-navy hover:underline" to={`/stock-transit/${row.id}`}>
                    {row.number}
                  </Link>
                ),
              },
              {
                header: 'Purchase order',
                cell: (row) => <RecordRefLink reference={row.poNumber} to={row.poPath} />,
              },
              {
                header: 'Supplier',
                cell: (row) => <RecordRefLink reference={row.supplier} to={row.supplierPath} />,
              },
              {
                header: 'Status',
                cell: (row) => <StatusBadge status={row.status} />,
              },
              { header: 'Location', cell: (row) => row.location },
              { header: 'ETA', cell: (row) => row.eta },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}

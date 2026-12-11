import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { RecordRefLink } from '@/components/shared/related-records-card'
import { ResponsiveRecords } from '@/components/shared/responsive-records'
import { StatusBadge } from '@/components/shared/status-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DEFAULT_PRODUCT_OPTIONS,
  DEFAULT_PURCHASE_ORDER_OPTIONS,
} from '@/features/shared/data-filter'
import { LINKED } from '@/features/shared/linked-workflow'
import { useDataFilter } from '@/hooks/use-data-filter'
import { useDateTimeFilter } from '@/hooks/use-date-time-filter'

const STOCK_ROWS = [
  {
    id: 'stk-1',
    product: LINKED.product.name,
    productPath: LINKED.product.path,
    sku: LINKED.product.sku,
    warehouse: 'Main Karachi WH',
    available: 4200,
    reserved: 300,
    damaged: 20,
    status: 'Available',
    linkedPo: LINKED.purchaseOrder.number,
    linkedPoPath: LINKED.purchaseOrder.path,
    asOf: '2026-04-02',
  },
  {
    id: 'stk-2',
    product: 'Orthopedic Implant Kit',
    productPath: '/products',
    sku: 'OI-K-12',
    warehouse: 'Main Karachi WH',
    available: 18,
    reserved: 5,
    damaged: 0,
    status: 'Low stock',
    linkedPo: null as string | null,
    linkedPoPath: null as string | null,
    asOf: '2026-04-02',
  },
  {
    id: 'stk-3',
    product: 'IV Cannula 22G',
    productPath: '/products',
    sku: 'IV-22G',
    warehouse: 'Lahore Depot',
    available: 0,
    reserved: 0,
    damaged: 0,
    status: 'Out of stock',
    linkedPo: null as string | null,
    linkedPoPath: null as string | null,
    asOf: '2026-03-15',
  },
]

const INWARD_ROWS = [
  {
    id: 'in-1',
    reference: 'GRN-2026-018',
    product: LINKED.product.name,
    productPath: LINKED.product.path,
    sku: LINKED.product.sku,
    source: LINKED.shipment.number,
    sourcePath: LINKED.shipment.path,
    linkedPo: LINKED.purchaseOrder.number,
    qty: 2000,
    date: '2026-03-28',
  },
]

const OUTWARD_ROWS = [
  {
    id: 'out-1',
    reference: 'ISS-2026-007',
    product: LINKED.product.name,
    productPath: LINKED.product.path,
    sku: LINKED.product.sku,
    destination: LINKED.delivery.number,
    destinationPath: LINKED.delivery.path,
    linkedPo: LINKED.purchaseOrder.number,
    qty: 300,
    date: '2026-04-02',
  },
]

const STATUS_OPTIONS = [
  { value: 'Available', label: 'Available' },
  { value: 'Low stock', label: 'Low stock' },
  { value: 'Out of stock', label: 'Out of stock' },
  { value: 'Reserved', label: 'Reserved' },
]

export default function StockInHandPage() {
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()

  const stockRows = useMemo(() => {
    const byDate = filterByDate(STOCK_ROWS, (row) => row.asOf)
    return filterByData(byDate, (row) => ({
      product: `${row.sku} ${row.product}`,
      purchaseOrder: row.linkedPo,
      status: row.status,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  const inwardRows = useMemo(() => {
    const byDate = filterByDate(INWARD_ROWS, (row) => row.date)
    return filterByData(byDate, (row) => ({
      product: `${row.sku} ${row.product}`,
      purchaseOrder: row.linkedPo,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  const outwardRows = useMemo(() => {
    const byDate = filterByDate(OUTWARD_ROWS, (row) => row.date)
    return filterByData(byDate, (row) => ({
      product: `${row.sku} ${row.product}`,
      purchaseOrder: row.linkedPo,
    }))
  }, [dateFilter, dataFilter, filterByDate, filterByData])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock In-Hand"
        description="Warehouse stock registration, inward/outward movements, adjustments, and valuation."
      />
      <DateTimeFilterBar value={dateFilter} onChange={setDateFilter} />
      <DataFilterBar
        value={dataFilter}
        onChange={setDataFilter}
        showProduct
        showPurchaseOrder
        productOptions={DEFAULT_PRODUCT_OPTIONS}
        purchaseOrderOptions={DEFAULT_PURCHASE_ORDER_OPTIONS}
        statusOptions={STATUS_OPTIONS}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Available stock', value: '4,218' },
          { label: 'Reserved', value: '305' },
          { label: 'Damaged', value: '20' },
          { label: 'Out of stock SKUs', value: '1' },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader className="p-3 pb-1 sm:p-6 sm:pb-2">
              <CardTitle className="text-xs font-medium text-text-secondary sm:text-sm">
                {kpi.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 text-xl font-semibold text-navy sm:p-6 sm:pt-0 sm:text-2xl">
              {kpi.value}
            </CardContent>
          </Card>
        ))}
      </div>
      <Tabs defaultValue="stock" className="min-w-0">
        <TabsList>
          <TabsTrigger value="stock">Current stock</TabsTrigger>
          <TabsTrigger value="inward">Stock inward</TabsTrigger>
          <TabsTrigger value="outward">Stock outward</TabsTrigger>
          <TabsTrigger value="adjustments">Adjustments</TabsTrigger>
        </TabsList>
        <TabsContent value="stock">
          <Card className="min-w-0">
            <CardContent className="p-0">
              <ResponsiveRecords
                items={stockRows}
                getKey={(row) => row.id}
                emptyMessage="No stock rows match the selected filters."
                columns={[
                  {
                    header: 'Product',
                    cell: (row) => <RecordRefLink reference={row.product} to={row.productPath} />,
                  },
                  {
                    header: 'SKU',
                    cell: (row) => (
                      <Link className="text-navy hover:underline" to={row.productPath}>
                        {row.sku}
                      </Link>
                    ),
                  },
                  { header: 'Warehouse', cell: (row) => row.warehouse },
                  {
                    header: 'Linked PO',
                    cell: (row) =>
                      row.linkedPo && row.linkedPoPath ? (
                        <RecordRefLink reference={row.linkedPo} to={row.linkedPoPath} />
                      ) : (
                        '—'
                      ),
                  },
                  { header: 'Available', cell: (row) => row.available },
                  { header: 'Reserved', cell: (row) => row.reserved },
                  { header: 'Damaged', cell: (row) => row.damaged },
                  {
                    header: 'Status',
                    cell: (row) => <StatusBadge status={row.status} />,
                  },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="inward">
          <Card className="min-w-0">
            <CardContent className="p-0">
              <ResponsiveRecords
                items={inwardRows}
                getKey={(row) => row.id}
                emptyMessage="No inward movements match the selected filters."
                minWidthClass="min-w-[28rem]"
                columns={[
                  { header: 'GRN', cell: (row) => row.reference },
                  {
                    header: 'Product',
                    cell: (row) => <RecordRefLink reference={row.product} to={row.productPath} />,
                  },
                  {
                    header: 'From shipment',
                    cell: (row) => <RecordRefLink reference={row.source} to={row.sourcePath} />,
                  },
                  { header: 'Qty', cell: (row) => row.qty },
                  { header: 'Date', cell: (row) => row.date },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="outward">
          <Card className="min-w-0">
            <CardContent className="p-0">
              <ResponsiveRecords
                items={outwardRows}
                getKey={(row) => row.id}
                emptyMessage="No outward movements match the selected filters."
                minWidthClass="min-w-[28rem]"
                columns={[
                  { header: 'Issue', cell: (row) => row.reference },
                  {
                    header: 'Product',
                    cell: (row) => <RecordRefLink reference={row.product} to={row.productPath} />,
                  },
                  {
                    header: 'Delivery',
                    cell: (row) => (
                      <RecordRefLink reference={row.destination} to={row.destinationPath} />
                    ),
                  },
                  { header: 'Qty', cell: (row) => row.qty },
                  { header: 'Date', cell: (row) => row.date },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="adjustments">
          <Card>
            <CardContent className="p-4 text-sm text-text-secondary sm:p-6">
              Corrections, damaged stock, returns, and physical verification adjustments require
              approval. Adjustments stay linked to the product and warehouse they affect.
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

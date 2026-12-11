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
import { listImports } from '@/features/imports/api/imports-api'
import { listStock } from '@/features/inventory/api/inventory-api'
import { listProducts } from '@/features/products/api/products-api'
import { isWithinDateTimeFilter } from '@/features/shared/date-range'
import { LINKED, resolveReferencePath } from '@/features/shared/linked-workflow'
import { queryKeys } from '@/services/api/query-keys'
import type { StockBalance } from '@/types/entities'
import { DashboardFilters } from '../components/dashboard-filters'
import { formatKpi, KpiActionGrid } from '../components/kpi-action-grid'
import type { DashboardFilterState } from '../types'

function stockStatus(row: StockBalance) {
  if (row.available <= 0) return 'out_of_stock'
  if (row.available < 500) return 'low_stock'
  if ((row.damaged ?? 0) > 0) return 'damaged'
  if ((row.expired ?? 0) > 0) return 'expired'
  return 'available'
}

export default function StockDashboardPage() {
  const [filters, setFilters] = useState<DashboardFilterState>({ period: 'all' })
  const [activeKpi, setActiveKpi] = useState<string | undefined>()

  const stockQuery = useQuery({
    queryKey: queryKeys.inventory.stock({ page: 1, pageSize: 100 }),
    queryFn: ({ signal }) => listStock({ page: 1, pageSize: 100 }, signal),
  })
  const productsQuery = useQuery({
    queryKey: queryKeys.products.list({ page: 1, pageSize: 100 }),
    queryFn: ({ signal }) => listProducts({ page: 1, pageSize: 100 }, signal),
  })
  const transitQuery = useQuery({
    queryKey: queryKeys.imports.list({ page: 1, pageSize: 100 }),
    queryFn: ({ signal }) => listImports({ page: 1, pageSize: 100 }, signal),
  })

  const stock = stockQuery.data?.data ?? []
  const products = productsQuery.data?.data ?? []
  const imports = transitQuery.data?.data ?? []

  const inTransitShipments = useMemo(
    () =>
      imports.filter(
        (i) =>
          ['ordered', 'in_transit', 'arrived'].includes(i.status) &&
          (isWithinDateTimeFilter(i.expectedArrival, filters) ||
            isWithinDateTimeFilter(i.createdAt, filters)),
      ),
    [imports, filters],
  )

  const scoped = useMemo(() => {
    let rows = stock.filter(
      (r) =>
        isWithinDateTimeFilter(r.updatedAt, filters) ||
        isWithinDateTimeFilter(r.createdAt, filters),
    )
    if (filters.productId) {
      const product = products.find((p) => p.id === filters.productId)
      rows = rows.filter((r) => r.sku === filters.productId || (product ? r.sku === product.sku : false))
    }
    if (filters.supplierId) {
      // stock rows may not carry supplier; keep all unless product filter applies
    }
    const status = filters.status ?? activeKpi
    if (status === 'available') rows = rows.filter((r) => r.available > 0)
    if (status === 'reserved') rows = rows.filter((r) => r.reserved > 0)
    if (status === 'low_stock') rows = rows.filter((r) => r.available > 0 && r.available < 500)
    if (status === 'out_of_stock') rows = rows.filter((r) => r.available <= 0)
    if (status === 'damaged') rows = rows.filter((r) => (r.damaged ?? 0) > 0)
    if (status === 'expired') rows = rows.filter((r) => (r.expired ?? 0) > 0)
    if (status === 'in_hand') rows = rows.filter((r) => r.onHand > 0)
    return rows
  }, [stock, products, filters, activeKpi])

  const counts = useMemo(() => {
    const available = stock.reduce((s, r) => s + r.available, 0)
    const onHand = stock.reduce((s, r) => s + r.onHand, 0)
    const reserved = stock.reduce((s, r) => s + r.reserved, 0)
    const damaged = stock.reduce((s, r) => s + (r.damaged ?? 0), 0)
    const expired = stock.reduce((s, r) => s + (r.expired ?? 0), 0)
    return {
      products: products.length || new Set(stock.map((r) => r.sku)).size,
      available,
      onHand,
      inTransit: inTransitShipments.length,
      reserved,
      lowStock: stock.filter((r) => r.available > 0 && r.available < 500).length,
      outOfStock: stock.filter((r) => r.available <= 0).length,
      damaged,
      expired,
    }
  }, [stock, products, inTransitShipments])

  const loading = stockQuery.isLoading || productsQuery.isLoading || transitQuery.isLoading
  const error = stockQuery.error || productsQuery.error || transitQuery.error

  if (loading) return <LoadingSkeleton rows={10} />
  if (error) {
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          void stockQuery.refetch()
          void productsQuery.refetch()
          void transitQuery.refetch()
        }}
      />
    )
  }

  const setStatus = (status?: string) => {
    setActiveKpi(status)
    setFilters({ ...filters, status })
  }

  const kpis = [
    { ...formatKpi('products', 'Total registered products', counts.products), href: '/products', active: false },
    { ...formatKpi('available', 'Available stock', counts.available), onClick: () => setStatus('available'), active: activeKpi === 'available' },
    { ...formatKpi('on_hand', 'Stock in hand', counts.onHand), onClick: () => setStatus('in_hand'), active: activeKpi === 'in_hand' },
    { ...formatKpi('in_transit', 'Stock in transit', counts.inTransit, 'Active shipments'), href: '/stock-transit', active: false },
    { ...formatKpi('reserved', 'Reserved stock', counts.reserved), onClick: () => setStatus('reserved'), active: activeKpi === 'reserved' },
    { ...formatKpi('low_stock', 'Low-stock alerts', counts.lowStock, 'Available < 500'), onClick: () => setStatus('low_stock'), active: activeKpi === 'low_stock' },
    { ...formatKpi('out_of_stock', 'Out-of-stock products', counts.outOfStock), onClick: () => setStatus('out_of_stock'), active: activeKpi === 'out_of_stock' },
    { ...formatKpi('damaged', 'Damaged stock', counts.damaged), onClick: () => setStatus('damaged'), active: activeKpi === 'damaged' },
    { ...formatKpi('expired', 'Expired products', counts.expired), onClick: () => setStatus('expired'), active: activeKpi === 'expired' },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock dashboard"
        description="Registered products, availability, transit, reservations, and exception stock."
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button variant="outline" asChild className="w-full sm:w-auto">
              <Link to="/stock-in-hand">Stock in-hand</Link>
            </Button>
            <Button asChild className="w-full sm:w-auto">
              <Link to="/stock-transit">Track transit</Link>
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
        showProduct
        showSupplier
        productOptions={products.map((p) => ({ value: p.id, label: `${p.sku} — ${p.name}` }))}
        supplierOptions={[...new Set(imports.map((i) => i.supplierName).filter(Boolean))].map((name) => ({
          value: String(name),
          label: String(name),
        }))}
        statusOptions={[
          { value: 'available', label: 'Available' },
          { value: 'in_hand', label: 'In hand' },
          { value: 'reserved', label: 'Reserved' },
          { value: 'low_stock', label: 'Low stock' },
          { value: 'out_of_stock', label: 'Out of stock' },
          { value: 'damaged', label: 'Damaged' },
          { value: 'expired', label: 'Expired' },
        ]}
      />

      <KpiActionGrid items={kpis} />

      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Related options</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-1">
            <Link className="text-navy hover:underline" to="/stock-in-hand">Stock inward / outward</Link>
            <Link className="text-navy hover:underline" to="/stock-transit">Shipments & customs</Link>
            <Link className="text-navy hover:underline" to="/letters-of-credit">Letters of credit</Link>
            <Link className="text-navy hover:underline" to="/purchase-orders">Purchase orders</Link>
            <Link className="text-navy hover:underline" to="/products">Product registration</Link>
            <Link className="text-navy hover:underline" to="/reports">Inventory reports</Link>
          </CardContent>
        </Card>
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Stock balances · {scoped.length}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ResponsiveRecords
              items={scoped}
              getKey={(row) => row.id}
              emptyMessage="No stock rows match the selected filters."
              columns={[
                {
                  header: 'Product',
                  cell: (row) => (
                    <RecordRefLink
                      reference={row.productName}
                      to={
                        row.sku === LINKED.product.sku
                          ? LINKED.product.path
                          : resolveReferencePath(row.productName)
                      }
                    />
                  ),
                },
                {
                  header: 'SKU',
                  cell: (row) => (
                    <Link
                      className="text-navy hover:underline"
                      to={row.sku === LINKED.product.sku ? LINKED.product.path : '/stock-in-hand'}
                    >
                      {row.sku}
                    </Link>
                  ),
                },
                { header: 'Warehouse', cell: (row) => row.warehouseName },
                {
                  header: 'Available',
                  cell: (row) => row.available.toLocaleString('en-PK'),
                },
                {
                  header: 'Reserved',
                  cell: (row) => row.reserved.toLocaleString('en-PK'),
                },
                {
                  header: 'Status',
                  cell: (row) => <StatusBadge status={stockStatus(row)} />,
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-base">Shipments in transit · {inTransitShipments.length}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ResponsiveRecords
            items={inTransitShipments}
            getKey={(row) => row.id}
            emptyMessage="No shipments currently in transit."
            minWidthClass="min-w-[28rem]"
            columns={[
              {
                header: 'Shipment',
                cell: (row) => (
                  <Link className="font-medium text-navy hover:underline" to={`/stock-transit/${row.id}`}>
                    {row.reference}
                  </Link>
                ),
              },
              {
                header: 'Supplier',
                cell: (row) => (
                  <RecordRefLink
                    reference={row.supplierName}
                    to={
                      row.supplierId === LINKED.supplier.id
                        ? LINKED.supplier.path
                        : resolveReferencePath(row.supplierName)
                    }
                  />
                ),
              },
              {
                header: 'Status',
                cell: (row) => <StatusBadge status={row.status} />,
              },
              {
                header: 'ETA',
                cell: (row) => row.expectedArrival?.slice(0, 10) ?? '—',
              },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  )
}

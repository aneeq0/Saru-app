import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { type ColumnDef, type SortingState } from '@tanstack/react-table'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { RecordRefLink } from '@/components/shared/related-records-card'
import { SearchInput } from '@/components/shared/search-input'
import { StatusBadge } from '@/components/shared/status-badge'
import { DataTable } from '@/components/data-table/data-table'
import { useUrlTableState } from '@/hooks/use-url-table-state'
import { useDataFilter } from '@/hooks/use-data-filter'
import { useDateTimeFilter } from '@/hooks/use-date-time-filter'
import {
  DEFAULT_PURCHASE_ORDER_OPTIONS,
  DEFAULT_TENDER_OPTIONS,
} from '@/features/shared/data-filter'
import { formatDate } from '@/lib/format'
import { LINKED } from '@/features/shared/linked-workflow'
import type { Delivery } from '@/types/entities'
import { useDeliveriesList } from '../hooks/use-deliveries'

export function DeliveriesListPage() {
  const { state, setState } = useUrlTableState({ pageSize: 20, sorting: [{ id: 'updatedAt', desc: true }] })
  const query = useDeliveriesList({
    page: state.page,
    pageSize: state.pageSize,
    search: state.search,
    sortBy: state.sorting[0]?.id,
    sortDir: state.sorting[0]?.desc ? 'desc' : 'asc',
    status: state.filters.status
  })

  const columns = useMemo<ColumnDef<Delivery>[]>(
    () => [
      {
        accessorKey: 'deliveryNumber',
        header: 'Delivery #',
        cell: ({ row }) => (
          <Link to={`/deliveries/${row.original.id}`} className="font-medium text-teal hover:underline">
            {String(row.original.deliveryNumber)}
          </Link>
        ),
      },
      {
        id: 'purchaseOrder',
        header: 'Purchase order',
        cell: ({ row }) => {
          if (row.original.id === LINKED.delivery.id) {
            return <RecordRefLink reference={LINKED.purchaseOrder.number} to={LINKED.purchaseOrder.path} />
          }
          return <span className="text-text-secondary">—</span>
        },
      },
      {
        id: 'tender',
        header: 'Tender',
        cell: ({ row }) => {
          if (row.original.id === LINKED.delivery.id) {
            return <RecordRefLink reference={LINKED.tender.number} to={LINKED.tender.path} />
          }
          return <span className="text-text-secondary">—</span>
        },
      },
      { accessorKey: 'departmentName', header: 'Department' },
      {
        accessorKey: 'scheduledDate',
        header: 'Scheduled',
        cell: ({ getValue }) => (
          <span className="tabular-nums text-text-secondary">
            {getValue() ? formatDate(String(getValue())) : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => <StatusBadge status={String(getValue())} />,
      },
    ],
    [],
  )
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()
  const filteredRows = useMemo(() => {
    const byDate = filterByDate(query.data?.data ?? [], (row) => [
      row.scheduledDate,
      row.dispatchDate,
      row.updatedAt,
      row.createdAt,
    ])
    return filterByData(byDate, (row) => ({
      tender: row.contractNumber,
      purchaseOrder: row.id === 'del-001' ? 'PO-2026-0001' : undefined,
      status: row.status,
    }))
  }, [query.data?.data, filterByDate, filterByData])


  return (
    <div>
      <PageHeader
        title="Supplies & Deliveries"
        description="Outbound shipments to departments and delivery acknowledgements."
      />

      <DateTimeFilterBar
        value={dateFilter}
        onChange={(next) => {
          setDateFilter(next)
          setState({ page: 1 })
        }}
        className="mb-4"
      />

      <DataFilterBar
        value={dataFilter}
        onChange={(next) => {
          setDataFilter(next)
          setState({ page: 1 })
        }}
        className="mb-4"
        showTender
        showPurchaseOrder
        tenderOptions={DEFAULT_TENDER_OPTIONS}
        purchaseOrderOptions={DEFAULT_PURCHASE_ORDER_OPTIONS}
        statusOptions={[
          { value: 'scheduled', label: 'Scheduled' },
          { value: 'dispatched', label: 'Dispatched' },
          { value: 'delivered', label: 'Delivered' },
          { value: 'delayed', label: 'Delayed' },
          { value: 'returned', label: 'Returned' },
        ]}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={state.search}
          onChange={(search) => setState({ search, page: 1 })}
          placeholder="Search…"
          className="w-full sm:max-w-sm"
        />
        <select
          className="h-9 rounded-md border border-border bg-surface px-3 text-sm"
          value={state.filters.status ?? ''}
          onChange={(e) =>
            setState({ filters: { ...state.filters, status: e.target.value }, page: 1 })
          }
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={filteredRows}
        total={filteredRows.length}
        page={state.page}
        pageSize={state.pageSize}
        sorting={state.sorting}
        onSortingChange={(updater) => {
          const next = typeof updater === 'function' ? updater(state.sorting) : updater
          setState({ sorting: next as SortingState, page: 1 })
        }}
        onPageChange={(page) => setState({ page })}
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => void query.refetch()}
        getRowId={(row) => row.id}
        emptyTitle="No deliveries found"
        emptyDescription="Adjust filters or create a new delivery to get started."
      />
    </div>
  )
}

export default DeliveriesListPage

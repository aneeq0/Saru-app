import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { type ColumnDef, type SortingState } from '@tanstack/react-table'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { RecordRefLink } from '@/components/shared/related-records-card'
import { SearchInput } from '@/components/shared/search-input'
import { StatusBadge } from '@/components/shared/status-badge'
import { DataTable } from '@/components/data-table/data-table'
import {
  DEFAULT_PRODUCT_OPTIONS,
  DEFAULT_PURCHASE_ORDER_OPTIONS,
  DEFAULT_SUPPLIER_OPTIONS,
  DEFAULT_TENDER_OPTIONS,
  EMPTY_DATA_FILTER,
  matchesDataFilter,
  type DataFilterValue,
} from '@/features/shared/data-filter'
import {
  EMPTY_DATE_TIME_FILTER,
  isWithinDateTimeFilter,
  type DateTimeFilterValue,
} from '@/features/shared/date-range'
import { resolveReferencePath } from '@/features/shared/linked-workflow'
import { useUrlTableState } from '@/hooks/use-url-table-state'
import { formatCurrency, formatDate } from '@/lib/format'
import { api } from '@/services/api/client'
import { appendListQuery } from '@/services/api/list-query'
import type { PaginatedRequest, PaginatedResponse } from '@/types/api'

export type SimpleColumn =
  | { key: string; header: string; type?: 'text' }
  | { key: string; header: string; type: 'status' }
  | { key: string; header: string; type: 'date' }
  | { key: string; header: string; type: 'money'; currencyKey?: string }
  | { key: string; header: string; type: 'boolean' }
  | { key: string; header: string; type: 'number' }
  | { key: string; header: string; type: 'ref' }
  | { key: string; header: string; type: 'link'; pathPrefix: string; idKey?: string }

interface SimpleResourceListPageProps {
  title: string
  description: string
  endpoint: string
  queryKey: string
  columns: SimpleColumn[]
  searchPlaceholder?: string
  statusFilterOptions?: { value: string; label: string }[]
  defaultSortId?: string
  /** Field used for date/time filtering (e.g. createdAt, issuedAt, scheduledDate). */
  dateFilterField?: string
  showTimeFilter?: boolean
  /** Enable tender/supplier/product/PO/status data filters. */
  showDataFilters?: boolean
  showTenderFilter?: boolean
  showSupplierFilter?: boolean
  showProductFilter?: boolean
  showPurchaseOrderFilter?: boolean
  tenderField?: string
  supplierField?: string
  productField?: string
  purchaseOrderField?: string
  statusField?: string
}

function listResource<T>(
  endpoint: string,
  params: PaginatedRequest & { status?: string },
  signal?: AbortSignal,
) {
  const q = appendListQuery({
    page: params.page,
    pageSize: params.pageSize,
    search: params.search,
    sortBy: params.sortBy,
    sortDir: params.sortDir,
    status: params.status,
  })
  return api.get<PaginatedResponse<T>>(`${endpoint}?${q.toString()}`, { signal })
}

function cellValue(row: Record<string, unknown>, key: string): unknown {
  return row[key]
}

export function SimpleResourceListPage({
  title,
  description,
  endpoint,
  queryKey,
  columns: columnDefs,
  searchPlaceholder = 'Search…',
  statusFilterOptions,
  defaultSortId = 'updatedAt',
  dateFilterField = 'updatedAt',
  showTimeFilter = true,
  showDataFilters = true,
  showTenderFilter = false,
  showSupplierFilter = false,
  showProductFilter = false,
  showPurchaseOrderFilter = false,
  tenderField = 'tenderNumber',
  supplierField = 'supplierName',
  productField = 'productName',
  purchaseOrderField = 'purchaseOrderNumber',
  statusField = 'status',
}: SimpleResourceListPageProps) {
  const { state, setState } = useUrlTableState({
    pageSize: 20,
    sorting: [{ id: defaultSortId, desc: true }],
  })
  const [dateFilter, setDateFilter] = useState<DateTimeFilterValue>(EMPTY_DATE_TIME_FILTER)
  const [dataFilter, setDataFilter] = useState<DataFilterValue>(EMPTY_DATA_FILTER)

  const query = useQuery({
    queryKey: [
      queryKey,
      'list',
      state.page,
      state.pageSize,
      state.search,
      state.sorting,
      state.filters.status,
    ],
    queryFn: ({ signal }) =>
      listResource<Record<string, unknown>>(
        endpoint,
        {
          page: state.page,
          pageSize: state.pageSize,
          search: state.search,
          sortBy: state.sorting[0]?.id,
          sortDir: state.sorting[0]?.desc ? 'desc' : 'asc',
          status: state.filters.status,
        },
        signal,
      ),
    placeholderData: (prev) => prev,
  })

  const filteredRows = useMemo(() => {
    let rows = query.data?.data ?? []
    if (dateFilterField) {
      rows = rows.filter((row) =>
        isWithinDateTimeFilter(row[dateFilterField] as string | undefined, dateFilter),
      )
    }
    if (showDataFilters) {
      rows = rows.filter((row) =>
        matchesDataFilter(dataFilter, {
          tender: row[tenderField] as string | undefined,
          supplier: row[supplierField] as string | undefined,
          product: row[productField] as string | undefined,
          purchaseOrder: row[purchaseOrderField] as string | undefined,
          status: (row[statusField] as string | undefined) ?? (row.status as string | undefined),
        }),
      )
    }
    return rows
  }, [
    query.data?.data,
    dateFilter,
    dateFilterField,
    dataFilter,
    showDataFilters,
    tenderField,
    supplierField,
    productField,
    purchaseOrderField,
    statusField,
  ])

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(
    () =>
      columnDefs.map((col) => ({
        accessorKey: col.key,
        header: col.header,
        cell: ({ row }) => {
          const value = cellValue(row.original, col.key)
          if (col.type === 'status') {
            return <StatusBadge status={String(value ?? '')} />
          }
          if (col.type === 'date') {
            return (
              <span className="tabular-nums text-text-secondary">
                {value ? formatDate(String(value)) : '—'}
              </span>
            )
          }
          if (col.type === 'money') {
            const currency = String(cellValue(row.original, col.currencyKey ?? 'currency') ?? 'PKR')
            return (
              <span className="tabular-nums">
                {value == null ? '—' : formatCurrency(Number(value), currency)}
              </span>
            )
          }
          if (col.type === 'boolean') {
            return value ? 'Yes' : 'No'
          }
          if (col.type === 'number') {
            return <span className="tabular-nums">{value == null ? '—' : String(value)}</span>
          }
          if (col.type === 'ref') {
            if (value == null || value === '') return '—'
            const reference = String(value)
            return <RecordRefLink reference={reference} to={resolveReferencePath(reference)} />
          }
          if (col.type === 'link') {
            if (value == null || value === '') return '—'
            const id = String(cellValue(row.original, col.idKey ?? 'id') ?? '')
            const to = id ? `${col.pathPrefix}/${id}` : undefined
            if (!to) return String(value)
            return (
              <Link to={to} className="font-medium text-navy hover:underline">
                {String(value)}
              </Link>
            )
          }
          return value == null || value === '' ? '—' : String(value)
        },
      })),
    [columnDefs],
  )

  return (
    <div className="space-y-4">
      <PageHeader title={title} description={description} />

      <DateTimeFilterBar
        value={dateFilter}
        onChange={(next) => {
          setDateFilter(next)
          setState({ page: 1 })
        }}
        showTime={showTimeFilter}
      />

      {showDataFilters ? (
        <DataFilterBar
          value={dataFilter}
          onChange={(next) => {
            setDataFilter(next)
            setState({ page: 1 })
          }}
          showTender={showTenderFilter}
          showSupplier={showSupplierFilter}
          showProduct={showProductFilter}
          showPurchaseOrder={showPurchaseOrderFilter}
          showStatus={Boolean(statusFilterOptions?.length) || true}
          tenderOptions={DEFAULT_TENDER_OPTIONS}
          supplierOptions={DEFAULT_SUPPLIER_OPTIONS}
          productOptions={DEFAULT_PRODUCT_OPTIONS}
          purchaseOrderOptions={DEFAULT_PURCHASE_ORDER_OPTIONS}
          statusOptions={
            statusFilterOptions ?? [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'draft', label: 'Draft' },
            ]
          }
        />
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={state.search}
          onChange={(search) => setState({ search, page: 1 })}
          placeholder={searchPlaceholder}
          className="w-full sm:max-w-sm"
        />
        {statusFilterOptions ? (
          <select
            className="h-9 rounded-md border border-border bg-surface px-3 text-sm"
            value={state.filters.status ?? ''}
            onChange={(e) =>
              setState({ filters: { ...state.filters, status: e.target.value }, page: 1 })
            }
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {statusFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : null}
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
        getRowId={(row) => String(row.id)}
        emptyTitle="No records found"
        emptyDescription="Adjust filters or create a new record to get started."
      />
    </div>
  )
}

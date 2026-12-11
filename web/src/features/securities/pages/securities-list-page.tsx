import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { type ColumnDef, type SortingState } from '@tanstack/react-table'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { SearchInput } from '@/components/shared/search-input'
import { StatusBadge } from '@/components/shared/status-badge'
import { DataTable } from '@/components/data-table/data-table'
import { useUrlTableState } from '@/hooks/use-url-table-state'
import { useDataFilter } from '@/hooks/use-data-filter'
import { DEFAULT_TENDER_OPTIONS } from '@/features/shared/data-filter'
import { useDateTimeFilter } from '@/hooks/use-date-time-filter'
import { formatCurrency, formatDate } from '@/lib/format'
import type { SecurityInstrument } from '@/types/entities'
import { useSecuritiesList } from '../hooks/use-securities'

export function SecuritiesListPage() {
  const { state, setState } = useUrlTableState({ pageSize: 20, sorting: [{ id: 'updatedAt', desc: true }] })
  const query = useSecuritiesList({
    page: state.page,
    pageSize: state.pageSize,
    search: state.search,
    sortBy: state.sorting[0]?.id,
    sortDir: state.sorting[0]?.desc ? 'desc' : 'asc',
    status: state.filters.status
  })

  const columns = useMemo<ColumnDef<SecurityInstrument>[]>(
    () => [
      {
        accessorKey: 'reference',
        header: 'Reference',
        cell: ({ row }) => (
          <Link to={`/securities/${row.original.id}`} className="font-medium text-teal hover:underline">
            {String(row.original.reference)}
          </Link>
        ),
      },
      { accessorKey: 'type', header: 'Type' },
      { accessorKey: 'issuingBank', header: 'Bank' },
      { accessorKey: 'amount', header: 'Amount', cell: ({ row }) => <span className="tabular-nums">{formatCurrency(row.original.amount, row.original.currency)}</span> },
      { accessorKey: 'expiryDate', header: 'Expiry', cell: ({ getValue }) => <span className="tabular-nums text-text-secondary">{getValue() ? formatDate(String(getValue())) : '—'}</span> },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
    ],
    [],
  )
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const { dataFilter, setDataFilter, filterByData } = useDataFilter()
  const filteredRows = useMemo(() => {
    const byDate = filterByDate(query.data?.data ?? [], (row) => [row.issueDate, row.expiryDate, row.updatedAt])
    return filterByData(byDate, (row) => ({ tender: row.linkedTenderNumber, status: row.status }))
  }, [query.data?.data, filterByDate, filterByData])


  return (
    <div>
      <PageHeader
        title="Securities & CDRs"
        description="Bank guarantees, pay orders, and tender-linked instruments."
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
        tenderOptions={DEFAULT_TENDER_OPTIONS}
        statusOptions={[
          { value: 'active', label: 'Active' },
          { value: 'submitted', label: 'Submitted' },
          { value: 'released', label: 'Released' },
          { value: 'expired', label: 'Expired' },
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
        emptyTitle="No records found"
        emptyDescription="Adjust filters or create a new record to get started."
      />
    </div>
  )
}

export default SecuritiesListPage

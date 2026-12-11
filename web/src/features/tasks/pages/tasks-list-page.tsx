import { useMemo } from 'react'
import { type ColumnDef, type SortingState } from '@tanstack/react-table'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { SearchInput } from '@/components/shared/search-input'
import { StatusBadge } from '@/components/shared/status-badge'
import { DataTable } from '@/components/data-table/data-table'
import { useUrlTableState } from '@/hooks/use-url-table-state'
import { useDateTimeFilter } from '@/hooks/use-date-time-filter'
import { formatDate } from '@/lib/format'
import type { TaskItem } from '@/types/entities'
import { useTasksList } from '../hooks/use-tasks'

export function TasksListPage() {
  const { state, setState } = useUrlTableState({ pageSize: 20, sorting: [{ id: 'dueDate', desc: false }] })
  const query = useTasksList({
    page: state.page,
    pageSize: state.pageSize,
    search: state.search,
    sortBy: state.sorting[0]?.id,
    sortDir: state.sorting[0]?.desc ? 'desc' : 'asc'
  })

  const columns = useMemo<ColumnDef<TaskItem>[]>(
    () => [
      { accessorKey: 'title', header: 'Task' },
      { accessorKey: 'module', header: 'Module' },
      { accessorKey: 'priority', header: 'Priority', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={String(getValue())} /> },
      { accessorKey: 'dueDate', header: 'Due', cell: ({ getValue }) => <span className="tabular-nums text-text-secondary">{getValue() ? formatDate(String(getValue())) : '—'}</span> },
    ],
    [],
  )
  const { dateFilter, setDateFilter, filterByDate } = useDateTimeFilter()
  const filteredRows = useMemo(
    () => filterByDate(query.data?.data ?? [], (row) => row.dueDate),
    [query.data?.data, filterByDate],
  )


  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Assigned work items across modules requiring action."
      />

      <DateTimeFilterBar
        value={dateFilter}
        onChange={(next) => {
          setDateFilter(next)
          setState({ page: 1 })
        }}
        className="mb-4"
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={state.search}
          onChange={(search) => setState({ search, page: 1 })}
          placeholder="Search…"
          className="w-full sm:max-w-sm"
        />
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

export default TasksListPage

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type SortingState,
  type RowSelectionState,
} from '@tanstack/react-table'
import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { cn } from '@/lib/utils'

interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[]
  data: TData[]
  total: number
  page: number
  pageSize: number
  sorting?: SortingState
  onSortingChange?: OnChangeFn<SortingState>
  onPageChange?: (page: number) => void
  rowSelection?: RowSelectionState
  onRowSelectionChange?: OnChangeFn<RowSelectionState>
  isLoading?: boolean
  isError?: boolean
  error?: unknown
  onRetry?: () => void
  emptyTitle?: string
  emptyDescription?: string
  density?: 'comfortable' | 'compact'
  getRowId?: (row: TData) => string
}

function headerLabel<TData>(column: ColumnDef<TData, unknown>): string {
  if (typeof column.header === 'string') return column.header
  if ('accessorKey' in column && typeof column.accessorKey === 'string') {
    return column.accessorKey
  }
  return column.id ?? 'Field'
}

export function DataTable<TData>({
  columns,
  data,
  total,
  page,
  pageSize,
  sorting = [],
  onSortingChange,
  onPageChange,
  rowSelection,
  onRowSelectionChange,
  isLoading,
  isError,
  error,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting filters or create a new record.',
  density = 'comfortable',
  getRowId,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    state: { sorting, rowSelection },
    onSortingChange,
    onRowSelectionChange,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    getRowId,
  })

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError) return <ErrorState error={error} onRetry={onRetry} />
  if (!data.length) {
    return (
      <div className="overflow-hidden rounded-2xl border border-navy/10 bg-surface shadow-[0_10px_28px_rgba(10,25,41,0.05)]">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-navy/10 bg-surface shadow-[0_10px_28px_rgba(10,25,41,0.05)]">
      {/* Mobile card list */}
      <div className="divide-y divide-border md:hidden">
        {table.getRowModel().rows.map((row) => {
          const cells = row.getVisibleCells()
          const [primary, ...rest] = cells
          return (
            <article key={row.id} className="space-y-2.5 p-4">
              <div className="min-w-0 text-sm font-semibold text-navy">
                {primary
                  ? flexRender(primary.column.columnDef.cell, primary.getContext())
                  : null}
              </div>
              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {rest.map((cell) => (
                  <div key={cell.id} className="min-w-0">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">
                      {headerLabel(cell.column.columnDef)}
                    </dt>
                    <dd className="mt-0.5 truncate text-sm text-text">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          )
        })}
      </div>

      {/* Desktop table */}
      <div className="table-scroll hidden md:block">
        <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
          <thead className="bg-muted/70">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-border">
                {headerGroup.headers.map((header, index) => {
                  const canSort = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      className={cn(
                        'px-3 font-medium text-text-secondary',
                        density === 'compact' ? 'py-2' : 'py-3',
                        index === 0 && 'sticky left-0 z-10 bg-muted/95',
                      )}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 hover:text-text"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === 'asc' ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : sorted === 'desc' ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                {row.getVisibleCells().map((cell, index) => (
                  <td
                    key={cell.id}
                    className={cn(
                      'px-3 text-text',
                      density === 'compact' ? 'py-2' : 'py-3',
                      index === 0 && 'sticky left-0 z-10 bg-surface',
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-3 py-2.5 text-sm text-text-secondary sm:flex-row sm:items-center sm:justify-between">
        <p className="text-center sm:text-left">
          Showing{' '}
          <span className="tabular-nums text-text">
            {total === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}
          </span>{' '}
          of <span className="tabular-nums text-text">{total}</span>
        </p>
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
          >
            Previous
          </Button>
          <span className="tabular-nums">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

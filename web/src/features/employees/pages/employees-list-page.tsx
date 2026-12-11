import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { type ColumnDef, type SortingState } from '@tanstack/react-table'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmActionDialog } from '@/components/shared/confirm-action-dialog'
import { PageHeader } from '@/components/shared/page-header'
import { PermissionGuard } from '@/components/shared/permission-guard'
import { SearchInput } from '@/components/shared/search-input'
import { StatusBadge } from '@/components/shared/status-badge'
import { DataTable } from '@/components/data-table/data-table'
import { Button } from '@/components/ui/button'
import { useUrlTableState } from '@/hooks/use-url-table-state'
import { getUserFacingErrorMessage } from '@/services/api/errors'
import type { Employee } from '@/types/entities'
import { EmployeeFormDialog } from '../components/employee-form-dialog'
import {
  useCreateEmployee,
  useDeleteEmployee,
  useEmployeesList,
  useUpdateEmployee,
} from '../hooks/use-employees'

export function EmployeesListPage() {
  const { state, setState } = useUrlTableState({
    pageSize: 20,
    sorting: [{ id: 'updatedAt', desc: true }],
  })
  const query = useEmployeesList({
    page: state.page,
    pageSize: state.pageSize,
    search: state.search,
    sortBy: state.sorting[0]?.id,
    sortDir: state.sorting[0]?.desc ? 'desc' : 'asc',
    status: state.filters.status,
  })
  const createEmployee = useCreateEmployee()
  const updateEmployee = useUpdateEmployee()
  const deleteEmployee = useDeleteEmployee()

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editing, setEditing] = useState<Employee | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null)

  const columns = useMemo<ColumnDef<Employee>[]>(
    () => [
      {
        accessorKey: 'employeeCode',
        header: 'Code',
        cell: ({ row }) => (
          <Link
            to={`/admin/employees/${row.original.id}`}
            className="font-medium text-teal hover:underline"
          >
            {String(row.original.employeeCode)}
          </Link>
        ),
      },
      { accessorKey: 'firstName', header: 'First name' },
      { accessorKey: 'lastName', header: 'Last name' },
      { accessorKey: 'email', header: 'Email' },
      { accessorKey: 'role', header: 'Role' },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => <StatusBadge status={String(getValue())} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <PermissionGuard permission="employees:edit_draft">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`Edit ${row.original.firstName}`}
                onClick={() => {
                  setFormMode('edit')
                  setEditing(row.original)
                  setFormOpen(true)
                }}
              >
                <Pencil className="size-4" />
              </Button>
            </PermissionGuard>
            <PermissionGuard permission="employees:administer">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="text-danger hover:bg-danger/10 hover:text-danger"
                aria-label={`Delete ${row.original.firstName}`}
                onClick={() => setDeleteTarget(row.original)}
              >
                <Trash2 className="size-4" />
              </Button>
            </PermissionGuard>
          </div>
        ),
      },
    ],
    [],
  )

  return (
    <div>
      <PageHeader
        title="Employees"
        description="Portal users, roles, and access status."
        actions={
          <PermissionGuard permission="employees:create">
            <Button
              variant="teal"
              className="w-full sm:w-auto"
              onClick={() => {
                setFormMode('create')
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <Plus className="size-4" />
              Add employee
            </Button>
          </PermissionGuard>
        }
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
          <option value="locked">Locked</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={query.data?.data ?? []}
        total={query.data?.meta?.total ?? 0}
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
        emptyTitle="No employees found"
        emptyDescription="Add an employee to grant portal access."
      />

      <EmployeeFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={formMode}
        initial={editing}
        loading={createEmployee.isPending || updateEmployee.isPending}
        onSubmit={async (values) => {
          try {
            if (formMode === 'create') {
              await createEmployee.mutateAsync(values)
              toast.success('Employee added')
            } else if (editing) {
              await updateEmployee.mutateAsync({
                id: editing.id,
                body: { ...values, version: editing.version },
              })
              toast.success('Employee updated')
            }
            setFormOpen(false)
          } catch (err) {
            toast.error(getUserFacingErrorMessage(err))
          }
        }}
      />

      <ConfirmActionDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete employee?"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.firstName} ${deleteTarget.lastName} (${deleteTarget.email}) from the portal. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        loading={deleteEmployee.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return
          try {
            await deleteEmployee.mutateAsync(deleteTarget.id)
            toast.success('Employee deleted')
            setDeleteTarget(null)
          } catch (err) {
            toast.error(getUserFacingErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

export default EmployeesListPage

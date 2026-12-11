import { useMemo, useState } from 'react'
import { Pencil, Shield } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { PermissionGuard } from '@/components/shared/permission-guard'
import { SearchInput } from '@/components/shared/search-input'
import { ResponsiveRecords } from '@/components/shared/responsive-records'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { ErrorState } from '@/components/shared/error-state'
import { getUserFacingErrorMessage } from '@/services/api/errors'
import type { RoleRecord } from '@/types/entities'
import { RolePermissionsDialog } from '../components/role-permissions-dialog'
import { useRolesList, useUpdateRole } from '../hooks/use-roles'

export default function RolesListPage() {
  const query = useRolesList()
  const updateRole = useUpdateRole()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<RoleRecord | null>(null)

  const rows = useMemo(() => {
    const data = query.data?.data ?? []
    const q = search.trim().toLowerCase()
    if (!q) return data
    return data.filter(
      (role) =>
        role.name.toLowerCase().includes(q) ||
        role.code.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q),
    )
  }, [query.data?.data, search])

  return (
    <div className="space-y-4">
      <PageHeader
        title="Roles & permissions"
        description="Assign module access for each system role. Changes apply to employees using that role."
      />

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search roles…"
        className="w-full sm:max-w-sm"
      />

      {query.isLoading ? <LoadingSkeleton rows={6} /> : null}
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : null}

      {!query.isLoading && !query.isError ? (
        <Card className="min-w-0">
          <CardContent className="p-0">
            <ResponsiveRecords
              items={rows}
              getKey={(row) => row.id}
              emptyMessage="No roles match your search."
              columns={[
                {
                  header: 'Role',
                  cell: (row) => (
                    <div className="flex items-start gap-2">
                      <Shield className="mt-0.5 size-4 text-teal" aria-hidden />
                      <div>
                        <p className="font-semibold text-navy">{row.name}</p>
                        <p className="text-xs text-text-secondary">{row.code}</p>
                      </div>
                    </div>
                  ),
                },
                { header: 'Description', cell: (row) => row.description },
                {
                  header: 'Users',
                  cell: (row) => <span className="tabular-nums">{row.userCount}</span>,
                },
                {
                  header: 'Permissions',
                  cell: (row) => (
                    <span className="tabular-nums">
                      {row.permissions?.length ?? row.permissionCount}
                    </span>
                  ),
                },
                {
                  header: 'System',
                  cell: (row) => (row.isSystem ? 'Yes' : 'No'),
                },
                {
                  header: 'Actions',
                  cell: (row) => (
                    <PermissionGuard permission="roles:administer">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditing(row)}
                      >
                        <Pencil className="size-3.5" />
                        Edit permissions
                      </Button>
                    </PermissionGuard>
                  ),
                },
              ]}
            />
          </CardContent>
        </Card>
      ) : null}

      <RolePermissionsDialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        role={editing}
        loading={updateRole.isPending}
        onSubmit={async (values) => {
          if (!editing) return
          try {
            await updateRole.mutateAsync({
              id: editing.id,
              body: values,
            })
            toast.success(`Updated permissions for ${values.name}`)
            setEditing(null)
          } catch (err) {
            toast.error(getUserFacingErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

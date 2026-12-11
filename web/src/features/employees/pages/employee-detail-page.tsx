import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Shield, Trash2, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmActionDialog } from '@/components/shared/confirm-action-dialog'
import {
  DetailHero,
  DetailSection,
  InfoTile,
  InfoTileGrid,
} from '@/components/shared/detail-layout'
import { PermissionGuard } from '@/components/shared/permission-guard'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/format'
import { getUserFacingErrorMessage } from '@/services/api/errors'
import { EmployeeFormDialog } from '../components/employee-form-dialog'
import { useDeleteEmployee, useEmployee, useUpdateEmployee } from '../hooks/use-employees'

export function EmployeeDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch } = useEmployee(id)
  const updateEmployee = useUpdateEmployee()
  const deleteEmployee = useDeleteEmployee()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  if (isLoading) return <LoadingSkeleton rows={8} />
  if (isError || !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  return (
    <div className="space-y-6">
      <DetailHero
        eyebrow="Employee"
        title={`${data.firstName} ${data.lastName}`}
        description={String(data.employeeCode)}
        status={String(data.status)}
        metrics={[
          { label: 'Role', value: String(data.role) },
          { label: 'Department', value: String(data.department ?? '—') },
          {
            label: 'Last login',
            value: data.lastLoginAt ? formatDate(data.lastLoginAt) : '—',
          },
          { label: 'Updated', value: formatDate(data.updatedAt) },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              asChild
              className="border-white/25 bg-white/10 text-white hover:bg-white hover:text-navy"
            >
              <Link to="/admin/employees">
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>
            <PermissionGuard permission="employees:edit_draft">
              <Button variant="teal" onClick={() => setEditOpen(true)}>
                <Pencil className="size-4" />
                Edit role & details
              </Button>
            </PermissionGuard>
            <PermissionGuard permission="employees:administer">
              <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="size-4" />
                Delete
              </Button>
            </PermissionGuard>
          </>
        }
      />

      <DetailSection
        icon={UserRound}
        title="Profile"
        description="Contact and organisational assignment."
      >
        <InfoTileGrid>
          <InfoTile label="Email" value={String(data.email)} />
          <InfoTile label="Role" value={String(data.role)} />
          <InfoTile label="Department" value={String(data.department ?? '—')} />
          <InfoTile
            label="Last login"
            value={data.lastLoginAt ? formatDate(data.lastLoginAt) : '—'}
          />
          <InfoTile label="Employee code" value={String(data.employeeCode)} />
          <InfoTile label="Last updated" value={formatDate(data.updatedAt)} />
        </InfoTileGrid>
      </DetailSection>

      <DetailSection
        icon={Shield}
        title="Permissions"
        description="Access is controlled by the assigned role."
      >
        <p className="text-sm leading-relaxed text-text-secondary">
          Change the employee role here, or edit the role’s permission set under{' '}
          <Link to="/admin/roles" className="font-semibold text-teal hover:underline">
            Roles & permissions
          </Link>
          .
        </p>
      </DetailSection>

      <EmployeeFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        initial={data}
        loading={updateEmployee.isPending}
        onSubmit={async (values) => {
          try {
            await updateEmployee.mutateAsync({
              id: data.id,
              body: { ...values, version: data.version },
            })
            toast.success('Employee updated')
            setEditOpen(false)
          } catch (err) {
            toast.error(getUserFacingErrorMessage(err))
          }
        }}
      />

      <ConfirmActionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete employee?"
        description={`Remove ${data.firstName} ${data.lastName} from the portal. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleteEmployee.isPending}
        onConfirm={async () => {
          try {
            await deleteEmployee.mutateAsync(data.id)
            toast.success('Employee deleted')
            navigate('/admin/employees')
          } catch (err) {
            toast.error(getUserFacingErrorMessage(err))
          }
        }}
      />
    </div>
  )
}

export default EmployeeDetailPage

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Employee } from '@/types/entities'
import type { EmployeeWriteInput } from '../api/employees-api'
import { EMPLOYEE_ROLE_OPTIONS, EMPLOYEE_STATUS_OPTIONS } from '../lib/role-options'

interface EmployeeFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'create' | 'edit'
  initial?: Employee | null
  loading?: boolean
  onSubmit: (values: EmployeeWriteInput) => void | Promise<void>
}

const emptyForm: EmployeeWriteInput = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'Auditor',
  department: '',
  status: 'active',
}

export function EmployeeFormDialog({
  open,
  onOpenChange,
  mode,
  initial,
  loading,
  onSubmit,
}: EmployeeFormDialogProps) {
  const [form, setForm] = useState<EmployeeWriteInput>(emptyForm)

  useEffect(() => {
    if (!open) return
    if (mode === 'edit' && initial) {
      setForm({
        firstName: initial.firstName,
        lastName: initial.lastName,
        email: initial.email,
        role: initial.role,
        department: initial.department ?? '',
        status: initial.status,
        employeeCode: initial.employeeCode,
      })
      return
    }
    setForm(emptyForm)
  }, [open, mode, initial])

  function update<K extends keyof EmployeeWriteInput>(key: K, value: EmployeeWriteInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const canSubmit =
    form.firstName.trim() &&
    form.lastName.trim() &&
    form.email.trim() &&
    form.role.trim() &&
    !loading

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Add employee' : 'Edit employee'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Create a portal user and assign a role.'
              : 'Update profile, role, or access status.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="emp-first">First name</Label>
            <Input
              id="emp-first"
              value={form.firstName}
              onChange={(e) => update('firstName', e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="emp-last">Last name</Label>
            <Input
              id="emp-last"
              value={form.lastName}
              onChange={(e) => update('lastName', e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="emp-email">Email</Label>
            <Input
              id="emp-email"
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="emp-role">Role</Label>
            <select
              id="emp-role"
              className="h-9 w-full rounded-md border border-border bg-surface px-2 text-sm font-medium"
              value={form.role}
              onChange={(e) => update('role', e.target.value)}
              disabled={loading}
            >
              {EMPLOYEE_ROLE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.value}>
                  {opt.value}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="emp-status">Status</Label>
            <select
              id="emp-status"
              className="h-9 w-full rounded-md border border-border bg-surface px-2 text-sm font-medium"
              value={form.status ?? 'active'}
              onChange={(e) => update('status', e.target.value as Employee['status'])}
              disabled={loading}
            >
              {EMPLOYEE_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="emp-dept">Department</Label>
            <Input
              id="emp-dept"
              value={form.department ?? ''}
              onChange={(e) => update('department', e.target.value)}
              disabled={loading}
              placeholder="Optional"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" disabled={loading} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="teal"
            disabled={!canSubmit}
            onClick={() =>
              void onSubmit({
                ...form,
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim(),
                department: form.department?.trim() || undefined,
              })
            }
          >
            {loading ? 'Saving…' : mode === 'create' ? 'Add employee' : 'Save changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

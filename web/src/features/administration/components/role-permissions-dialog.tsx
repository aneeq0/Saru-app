import { useEffect, useMemo, useState } from 'react'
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
import type { RoleRecord } from '@/types/entities'
import type { PermissionAction, PermissionModule } from '@/types/permissions'

const MODULES: Array<{ id: PermissionModule; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'manufacturers', label: 'Manufacturers' },
  { id: 'suppliers', label: 'Suppliers' },
  { id: 'products', label: 'Products' },
  { id: 'tenders', label: 'Tenders' },
  { id: 'cdr', label: 'CDR' },
  { id: 'purchase_orders', label: 'Purchase orders' },
  { id: 'expenses', label: 'Expenses' },
  { id: 'deliveries', label: 'Deliveries' },
  { id: 'stock_transit', label: 'Stock in transit' },
  { id: 'letters_of_credit', label: 'Letters of credit' },
  { id: 'stock_in_hand', label: 'Stock in-hand' },
  { id: 'reports', label: 'Reports' },
  { id: 'documents', label: 'Documents' },
  { id: 'employees', label: 'Employees' },
  { id: 'roles', label: 'Roles' },
  { id: 'company_settings', label: 'Settings' },
  { id: 'audit', label: 'Audit' },
  { id: 'notifications', label: 'Notifications' },
]

const ACTIONS: Array<{ id: PermissionAction; label: string }> = [
  { id: 'view', label: 'View' },
  { id: 'create', label: 'Create' },
  { id: 'edit_draft', label: 'Edit' },
  { id: 'approve', label: 'Approve' },
  { id: 'export', label: 'Export' },
  { id: 'administer', label: 'Admin' },
]

interface RolePermissionsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: RoleRecord | null
  loading?: boolean
  onSubmit: (values: {
    name: string
    description: string
    permissions: string[]
  }) => void | Promise<void>
}

export function RolePermissionsDialog({
  open,
  onOpenChange,
  role,
  loading,
  onSubmit,
}: RolePermissionsDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!open || !role) return
    setName(role.name)
    setDescription(role.description)
    setSelected(new Set(role.permissions ?? []))
  }, [open, role])

  const selectedCount = selected.size

  const matrix = useMemo(
    () =>
      MODULES.map((mod) => ({
        ...mod,
        actions: ACTIONS.map((action) => {
          const key = `${mod.id}:${action.id}`
          return { ...action, key, checked: selected.has(key) }
        }),
      })),
    [selected],
  )

  function toggle(key: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleModule(moduleId: PermissionModule, enable: boolean) {
    setSelected((prev) => {
      const next = new Set(prev)
      for (const action of ACTIONS) {
        const key = `${moduleId}:${action.id}`
        if (enable) next.add(key)
        else next.delete(key)
      }
      return next
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Edit role & permissions</DialogTitle>
          <DialogDescription>
            {role
              ? `Configure access for ${role.name}. ${selectedCount} permissions selected.`
              : 'Configure role access.'}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="role-name">Role name</Label>
              <Input
                id="role-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading || role?.isSystem}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role-desc">Description</Label>
              <Input
                id="role-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-muted/70 text-xs uppercase tracking-wide text-text-secondary">
                <tr>
                  <th className="px-3 py-2 font-semibold">Module</th>
                  {ACTIONS.map((action) => (
                    <th key={action.id} className="px-2 py-2 text-center font-semibold">
                      {action.label}
                    </th>
                  ))}
                  <th className="px-2 py-2 text-center font-semibold">All</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map((row) => {
                  const allOn = row.actions.every((a) => a.checked)
                  return (
                    <tr key={row.id} className="border-t border-border">
                      <td className="px-3 py-2 font-medium text-navy">{row.label}</td>
                      {row.actions.map((action) => (
                        <td key={action.key} className="px-2 py-2 text-center">
                          <input
                            type="checkbox"
                            className="size-4 rounded border-border text-teal focus:ring-teal"
                            checked={action.checked}
                            disabled={loading}
                            onChange={() => toggle(action.key)}
                            aria-label={`${row.label} ${action.label}`}
                          />
                        </td>
                      ))}
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          className="text-xs font-semibold text-teal-hover hover:underline"
                          disabled={loading}
                          onClick={() => toggleModule(row.id, !allOn)}
                        >
                          {allOn ? 'Clear' : 'All'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" disabled={loading} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="teal"
            disabled={loading || !name.trim()}
            onClick={() =>
              void onSubmit({
                name: name.trim(),
                description: description.trim(),
                permissions: Array.from(selected).sort(),
              })
            }
          >
            {loading ? 'Saving…' : 'Save permissions'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

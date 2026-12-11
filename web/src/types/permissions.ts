/** Granular action permissions — backend remains the authority. */
export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit_draft'
  | 'submit'
  | 'approve'
  | 'finalize'
  | 'cancel'
  | 'reverse'
  | 'export'
  | 'administer'

export type PermissionModule =
  | 'dashboard'
  | 'notifications'
  | 'manufacturers'
  | 'suppliers'
  | 'products'
  | 'tenders'
  | 'cdr'
  | 'purchase_orders'
  | 'expenses'
  | 'deliveries'
  | 'stock_transit'
  | 'letters_of_credit'
  | 'stock_in_hand'
  | 'reports'
  | 'documents'
  | 'employees'
  | 'roles'
  | 'company_settings'
  | 'audit'

export type Permission = `${PermissionModule}:${PermissionAction}`

export type SystemRole =
  | 'owner'
  | 'tender_manager'
  | 'procurement_officer'
  | 'inventory_manager'
  | 'accounts_officer'
  | 'auditor'

export interface PermissionScope {
  warehouseIds?: string[]
  departmentIds?: string[]
  recordIds?: string[]
}

export interface UserPermissions {
  permissions: Permission[]
  scopes?: Partial<Record<PermissionModule, PermissionScope>>
}

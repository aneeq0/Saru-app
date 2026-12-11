/** Display roles used on employee records (match seeded demo labels). */
export const EMPLOYEE_ROLE_OPTIONS = [
  { value: 'Owner', code: 'owner' },
  { value: 'Tender Manager', code: 'tender_manager' },
  { value: 'Procurement Officer', code: 'procurement_officer' },
  { value: 'Inventory Manager', code: 'inventory_manager' },
  { value: 'Accounts Officer', code: 'accounts_officer' },
  { value: 'Auditor', code: 'auditor' },
] as const

export const EMPLOYEE_STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'locked', label: 'Locked' },
] as const

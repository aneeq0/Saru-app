import type { Permission, PermissionAction, PermissionModule, SystemRole } from '@/types/permissions'
import type { AuthUser } from '@/types/auth'

const ALL_ACTIONS: PermissionAction[] = [
  'view',
  'create',
  'edit_draft',
  'submit',
  'approve',
  'finalize',
  'cancel',
  'reverse',
  'export',
  'administer',
]

const ALL_MODULES: PermissionModule[] = [
  'dashboard',
  'notifications',
  'manufacturers',
  'suppliers',
  'products',
  'tenders',
  'cdr',
  'purchase_orders',
  'expenses',
  'deliveries',
  'stock_transit',
  'letters_of_credit',
  'stock_in_hand',
  'reports',
  'documents',
  'employees',
  'roles',
  'company_settings',
  'audit',
]

function expand(modules: PermissionModule[], actions: PermissionAction[]): Permission[] {
  return modules.flatMap((m) => actions.map((a) => `${m}:${a}` as Permission))
}

function allPermissions(): Permission[] {
  return expand(ALL_MODULES, ALL_ACTIONS)
}

/** Demo role → permission map. Backend remains authoritative in production. */
export const ROLE_PERMISSIONS: Record<SystemRole, Permission[]> = {
  owner: allPermissions(),
  tender_manager: [
    ...expand(
      [
        'dashboard',
        'notifications',
        'manufacturers',
        'suppliers',
        'products',
        'tenders',
        'cdr',
        'purchase_orders',
        'documents',
        'reports',
      ],
      ['view', 'create', 'edit_draft', 'submit', 'export'],
    ),
    'tenders:approve',
    'tenders:finalize',
    'cdr:approve',
    'purchase_orders:approve',
  ],
  procurement_officer: [
    ...expand(
      [
        'dashboard',
        'notifications',
        'manufacturers',
        'suppliers',
        'products',
        'tenders',
        'cdr',
        'purchase_orders',
        'expenses',
        'deliveries',
        'stock_transit',
        'letters_of_credit',
        'documents',
        'reports',
      ],
      ['view', 'create', 'edit_draft', 'submit', 'export'],
    ),
    'purchase_orders:approve',
    'purchase_orders:finalize',
    'letters_of_credit:approve',
  ],
  inventory_manager: [
    ...expand(
      [
        'dashboard',
        'notifications',
        'products',
        'purchase_orders',
        'deliveries',
        'stock_transit',
        'stock_in_hand',
        'documents',
        'reports',
      ],
      ['view', 'create', 'edit_draft', 'submit', 'export'],
    ),
    'stock_in_hand:approve',
    'stock_in_hand:finalize',
    'stock_in_hand:reverse',
    'deliveries:finalize',
  ],
  accounts_officer: [
    ...expand(
      [
        'dashboard',
        'notifications',
        'cdr',
        'purchase_orders',
        'expenses',
        'letters_of_credit',
        'documents',
        'reports',
      ],
      ['view', 'create', 'edit_draft', 'submit', 'export'],
    ),
    'expenses:approve',
    'expenses:finalize',
    'cdr:approve',
    'letters_of_credit:approve',
  ],
  auditor: expand(ALL_MODULES, ['view', 'export']),
}

export function hasPermission(
  user: AuthUser | null | undefined,
  permission: Permission | Permission[],
): boolean {
  if (!user || user.status !== 'active') return false
  const required = Array.isArray(permission) ? permission : [permission]
  return required.every((p) => user.permissions.includes(p))
}

export function hasAnyPermission(
  user: AuthUser | null | undefined,
  permissions: Permission[],
): boolean {
  if (!user || user.status !== 'active') return false
  return permissions.some((p) => user.permissions.includes(p))
}

export function canViewModule(user: AuthUser | null | undefined, module: PermissionModule): boolean {
  return hasPermission(user, `${module}:view`)
}

export function getPermissionsForRole(role: SystemRole): Permission[] {
  return ROLE_PERMISSIONS[role] ?? []
}

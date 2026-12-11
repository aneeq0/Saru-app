import { describe, expect, it } from 'vitest'
import { getPermissionsForRole, hasPermission, canViewModule } from './permissions'
import type { AuthUser } from '@/types/auth'
import type { Permission } from '@/types/permissions'

function user(role: AuthUser['role'], overrides?: Partial<AuthUser>): AuthUser {
  return {
    id: 'u-1',
    email: 'test@saru.demo',
    firstName: 'Test',
    lastName: 'User',
    displayName: 'Test User',
    role,
    roleLabel: role,
    status: 'active',
    permissions: getPermissionsForRole(role),
    ...overrides,
  }
}

describe('permissions', () => {
  it('grants owner full administer on employees', () => {
    expect(hasPermission(user('owner'), 'employees:administer')).toBe(true)
  })

  it('denies auditor create on products', () => {
    expect(hasPermission(user('auditor'), 'products:create')).toBe(false)
    expect(canViewModule(user('auditor'), 'products')).toBe(true)
  })

  it('denies inactive users even with permissions listed', () => {
    const inactive = user('owner', { status: 'inactive' })
    expect(hasPermission(inactive, 'dashboard:view')).toBe(false)
  })

  it('allows accounts officer to finalize expenses', () => {
    expect(hasPermission(user('accounts_officer'), 'expenses:finalize')).toBe(true)
  })

  it('maps legacy live API modules onto redesign nav modules', () => {
    // Live Railway may still return legacy codes; cast mirrors runtime payload.
    const legacyPermissions = [
      'dashboard:view',
      'securities:view',
      'contracts:view',
      'imports:view',
      'inventory:view',
      'payments:view',
      'tenders:view',
    ] as Permission[]

    const liveUser = user('procurement_officer', { permissions: legacyPermissions })
    expect(canViewModule(liveUser, 'cdr')).toBe(true)
    expect(canViewModule(liveUser, 'purchase_orders')).toBe(true)
    expect(canViewModule(liveUser, 'stock_transit')).toBe(true)
    expect(canViewModule(liveUser, 'letters_of_credit')).toBe(true)
    expect(canViewModule(liveUser, 'stock_in_hand')).toBe(true)
    expect(canViewModule(liveUser, 'expenses')).toBe(true)
  })

  it('gives owner unrestricted access even with an empty permission list', () => {
    const bareOwner = user('owner', { permissions: [] })
    expect(canViewModule(bareOwner, 'cdr')).toBe(true)
    expect(hasPermission(bareOwner, 'employees:administer')).toBe(true)
    expect(hasPermission(bareOwner, 'purchase_orders:finalize')).toBe(true)
  })
})

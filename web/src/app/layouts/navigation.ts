import type { LucideIcon } from 'lucide-react'
import {
  Archive,
  Bell,
  Boxes,
  Building2,
  ClipboardList,
  FileText,
  Gavel,
  HandCoins,
  LayoutDashboard,
  Package,
  PackageCheck,
  Receipt,
  Settings,
  Shield,
  Ship,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
} from 'lucide-react'
import type { PermissionModule } from '@/types/permissions'

export interface NavItem {
  title: string
  path: string
  icon: LucideIcon
  module: PermissionModule
  keywords?: string[]
}

export interface NavGroup {
  id: string
  label: string
  items: NavItem[]
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'overview',
    label: 'OVERVIEW',
    items: [
      { title: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, module: 'dashboard' },
      {
        title: 'Tender dashboard',
        path: '/dashboard/tenders',
        icon: Gavel,
        module: 'dashboard',
        keywords: ['tender kpi', 'deadlines', 'awarded'],
      },
      {
        title: 'Stock dashboard',
        path: '/dashboard/stock',
        icon: PackageCheck,
        module: 'dashboard',
        keywords: ['inventory kpi', 'low stock', 'transit'],
      },
      {
        title: 'Delivery dashboard',
        path: '/dashboard/deliveries',
        icon: Truck,
        module: 'dashboard',
        keywords: ['delivery kpi', 'delayed', 'returned'],
      },
    ],
  },
  {
    id: 'partners',
    label: 'PARTNERS & CATALOGUE',
    items: [
      { title: 'Manufacturers', path: '/manufacturers', icon: Boxes, module: 'manufacturers' },
      { title: 'Suppliers', path: '/suppliers', icon: Building2, module: 'suppliers' },
      { title: 'Products', path: '/products', icon: Package, module: 'products' },
    ],
  },
  {
    id: 'procurement',
    label: 'PROCUREMENT',
    items: [
      { title: 'Tenders', path: '/tenders', icon: Gavel, module: 'tenders' },
      {
        title: 'CDR',
        path: '/cdr',
        icon: HandCoins,
        module: 'cdr',
        keywords: ['call deposit', 'security', 'bid bond'],
      },
      {
        title: 'Purchase Orders',
        path: '/purchase-orders',
        icon: ShoppingCart,
        module: 'purchase_orders',
      },
      { title: 'Expenses', path: '/expenses', icon: Wallet, module: 'expenses' },
    ],
  },
  {
    id: 'supply-chain',
    label: 'SUPPLY CHAIN',
    items: [
      {
        title: 'Supplies & Deliveries',
        path: '/deliveries',
        icon: Truck,
        module: 'deliveries',
        keywords: ['supply', 'challan', 'shipment'],
      },
      {
        title: 'Stock in Transit',
        path: '/stock-transit',
        icon: Ship,
        module: 'stock_transit',
        keywords: ['import', 'lc', 'customs'],
      },
      {
        title: 'Letters of Credit',
        path: '/letters-of-credit',
        icon: Receipt,
        module: 'letters_of_credit',
        keywords: ['lc', 'bank'],
      },
      {
        title: 'Stock In-Hand',
        path: '/stock-in-hand',
        icon: Archive,
        module: 'stock_in_hand',
        keywords: ['inventory', 'warehouse'],
      },
    ],
  },
  {
    id: 'analytics-system',
    label: 'ANALYTICS & SYSTEM',
    items: [
      { title: 'Reports', path: '/reports', icon: FileText, module: 'reports' },
      { title: 'Documents', path: '/documents', icon: ClipboardList, module: 'documents' },
      { title: 'Notifications', path: '/notifications', icon: Bell, module: 'notifications' },
      { title: 'Users & Roles', path: '/admin/employees', icon: Users, module: 'employees' },
      { title: 'Roles', path: '/admin/roles', icon: Shield, module: 'roles' },
      {
        title: 'Settings',
        path: '/admin/settings',
        icon: Settings,
        module: 'company_settings',
      },
      { title: 'Audit', path: '/admin/audit', icon: ClipboardList, module: 'audit' },
    ],
  },
]

export const FLAT_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items)

export function findNavItemByPath(pathname: string): NavItem | undefined {
  const normalized = pathname.replace(/\/$/, '') || '/'
  const exact = FLAT_NAV_ITEMS.find((item) => item.path === normalized)
  if (exact) return exact
  return [...FLAT_NAV_ITEMS]
    .sort((a, b) => b.path.length - a.path.length)
    .find((item) => normalized.startsWith(`${item.path}/`))
}

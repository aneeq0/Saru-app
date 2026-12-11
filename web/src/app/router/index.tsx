import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { AppShell } from '@/app/layouts/app-shell'
import { ProtectedRoute } from '@/features/auth/components/protected-route'
import { ForgotPasswordPage } from '@/features/auth/pages/forgot-password-page'
import { LoginPage } from '@/features/auth/pages/login-page'
import { NotFoundPage } from '@/features/auth/pages/not-found-page'
import { UnauthorizedPage } from '@/features/auth/pages/unauthorized-page'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'

function lazyNamed<T extends Record<string, ComponentType>>(loader: () => Promise<T>, name: keyof T) {
  return lazy(() => loader().then((module) => ({ default: module[name] as ComponentType })))
}

function LazyPage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingSkeleton rows={6} className="p-4" />}>{children}</Suspense>
}

const DashboardPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'DashboardPage')
const TenderDashboardPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'TenderDashboardPage')
const StockDashboardPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'StockDashboardPage')
const DeliveryDashboardPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'DeliveryDashboardPage')
const NotificationsPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'NotificationsPage')
const ProductsPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ProductsPage')
const ProductDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ProductDetailPage')
const ProductFormPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ProductFormPage')
const SuppliersPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'SuppliersPage')
const SupplierDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'SupplierDetailPage')
const ManufacturersPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ManufacturersPage')
const ManufacturerDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ManufacturerDetailPage')
const TendersPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'TendersPage')
const TenderDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'TenderDetailPage')
const TenderFormPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'TenderFormPage')
const CdrPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'CdrPage')
const CdrDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'CdrDetailPage')
const CdrFormPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'CdrFormPage')
const PurchaseOrdersPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'PurchaseOrdersPage')
const PurchaseOrderDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'PurchaseOrderDetailPage')
const PurchaseOrderFormPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'PurchaseOrderFormPage')
const ExpensesPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ExpensesPage')
const ExpenseDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ExpenseDetailPage')
const ExpenseFormPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ExpenseFormPage')
const DeliveriesPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'DeliveriesPage')
const DeliveryDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'DeliveryDetailPage')
const StockTransitPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'StockTransitPage')
const StockTransitDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'StockTransitDetailPage')
const LettersOfCreditPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'LettersOfCreditPage')
const LetterOfCreditDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'LetterOfCreditDetailPage')
const LetterOfCreditFormPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'LetterOfCreditFormPage')
const StockInHandPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'StockInHandPage')
const DocumentsPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'DocumentsPage')
const ReportsPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ReportsPage')
const ReportDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'ReportDetailPage')
const EmployeesPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'EmployeesPage')
const EmployeeDetailPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'EmployeeDetailPage')
const RolesPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'RolesPage')
const CompanySettingsPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'CompanySettingsPage')
const AuditPage = lazyNamed(() => import('@/app/router/lazy-pages'), 'AuditPage')

function withSuspense(element: React.ReactNode) {
  return <LazyPage>{element}</LazyPage>
}

const protectedChildren: RouteObject[] = [
  { index: true, element: <Navigate to="/dashboard" replace /> },
  { path: 'dashboard', element: withSuspense(<DashboardPage />) },
  { path: 'dashboard/tenders', element: withSuspense(<TenderDashboardPage />) },
  { path: 'dashboard/stock', element: withSuspense(<StockDashboardPage />) },
  { path: 'dashboard/deliveries', element: withSuspense(<DeliveryDashboardPage />) },
  { path: 'notifications', element: withSuspense(<NotificationsPage />) },
  { path: 'manufacturers', element: withSuspense(<ManufacturersPage />) },
  { path: 'manufacturers/:id', element: withSuspense(<ManufacturerDetailPage />) },
  { path: 'suppliers', element: withSuspense(<SuppliersPage />) },
  { path: 'suppliers/:id', element: withSuspense(<SupplierDetailPage />) },
  { path: 'products', element: withSuspense(<ProductsPage />) },
  { path: 'products/new', element: withSuspense(<ProductFormPage />) },
  { path: 'products/:id/edit', element: withSuspense(<ProductFormPage />) },
  { path: 'products/:id', element: withSuspense(<ProductDetailPage />) },
  { path: 'tenders', element: withSuspense(<TendersPage />) },
  { path: 'tenders/new', element: withSuspense(<TenderFormPage />) },
  { path: 'tenders/:id', element: withSuspense(<TenderDetailPage />) },
  { path: 'cdr', element: withSuspense(<CdrPage />) },
  { path: 'cdr/new', element: withSuspense(<CdrFormPage />) },
  { path: 'cdr/:id', element: withSuspense(<CdrDetailPage />) },
  { path: 'purchase-orders', element: withSuspense(<PurchaseOrdersPage />) },
  { path: 'purchase-orders/new', element: withSuspense(<PurchaseOrderFormPage />) },
  { path: 'purchase-orders/:id', element: withSuspense(<PurchaseOrderDetailPage />) },
  { path: 'expenses', element: withSuspense(<ExpensesPage />) },
  { path: 'expenses/new', element: withSuspense(<ExpenseFormPage />) },
  { path: 'expenses/:id', element: withSuspense(<ExpenseDetailPage />) },
  { path: 'deliveries', element: withSuspense(<DeliveriesPage />) },
  { path: 'deliveries/:id', element: withSuspense(<DeliveryDetailPage />) },
  { path: 'stock-transit', element: withSuspense(<StockTransitPage />) },
  { path: 'stock-transit/:id', element: withSuspense(<StockTransitDetailPage />) },
  { path: 'letters-of-credit', element: withSuspense(<LettersOfCreditPage />) },
  { path: 'letters-of-credit/new', element: withSuspense(<LetterOfCreditFormPage />) },
  { path: 'letters-of-credit/:id', element: withSuspense(<LetterOfCreditDetailPage />) },
  { path: 'stock-in-hand', element: withSuspense(<StockInHandPage />) },
  { path: 'documents', element: withSuspense(<DocumentsPage />) },
  { path: 'reports', element: withSuspense(<ReportsPage />) },
  { path: 'reports/:reportId', element: withSuspense(<ReportDetailPage />) },
  { path: 'admin/employees', element: withSuspense(<EmployeesPage />) },
  { path: 'admin/employees/:id', element: withSuspense(<EmployeeDetailPage />) },
  { path: 'admin/roles', element: withSuspense(<RolesPage />) },
  { path: 'admin/settings', element: withSuspense(<CompanySettingsPage />) },
  { path: 'admin/audit', element: withSuspense(<AuditPage />) },
]

export const appRouter = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: protectedChildren,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

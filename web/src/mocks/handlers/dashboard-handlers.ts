import { http, HttpResponse } from 'msw'
import { store } from '@/mocks/data/store'
import { getMockSession } from '@/mocks/session'
import { delay } from '@/mocks/utils/pagination'
import type { DashboardKpi, DashboardPayload } from '@/features/dashboard/types'
import type { ApiErrorBody } from '@/types/api'
import type { SystemRole } from '@/types/permissions'

const API = '*/api'

function kpi(
  id: string,
  label: string,
  value: number,
  extras?: Partial<Pick<DashboardKpi, 'hint' | 'delta' | 'deltaTone'>>,
): DashboardKpi {
  return {
    id,
    label,
    value,
    formattedValue: Number.isInteger(value)
      ? value.toLocaleString('en-PK')
      : value.toLocaleString('en-PK', { maximumFractionDigits: 1 }),
    ...extras,
  }
}

function buildDashboard(role: SystemRole): DashboardPayload {
  const totalTenders = store.tenders.length
  const newTenders = store.tenders.filter((t) =>
    ['identified', 'draft', 'new'].includes(t.stage),
  ).length
  const applied = store.tenders.filter((t) =>
    ['preparing', 'submitted', 'applied'].includes(t.stage),
  ).length
  const underProcess = store.tenders.filter((t) =>
    ['under_review', 'under_evaluation', 'technical_evaluation', 'financial_evaluation'].includes(
      t.stage,
    ),
  ).length
  const accepted = store.tenders.filter((t) =>
    ['awarded', 'partially_awarded'].includes(t.stage),
  ).length
  const rejected = store.tenders.filter((t) =>
    ['lost', 'closed', 'cancelled'].includes(t.stage),
  ).length
  const awarded = store.tenders.filter((t) =>
    ['awarded', 'partially_awarded'].includes(t.stage),
  ).length
  const pendingDecision = store.tenders.filter((t) =>
    ['submitted', 'under_review'].includes(t.stage),
  ).length

  const totalProducts = store.products.length
  const available = store.stock.reduce((s, r) => s + r.available, 0)
  const onHand = store.stock.reduce((s, r) => s + r.onHand, 0)
  const reserved = store.stock.reduce((s, r) => s + r.reserved, 0)
  const damaged = store.stock.reduce((s, r) => s + r.damaged, 0)
  const inTransit = store.imports.filter((i) =>
    ['ordered', 'in_transit', 'arrived'].includes(i.status),
  ).length
  const lowStock = store.stock.filter((s) => s.available < 500).length
  const outOfStock = store.stock.filter((s) => s.available <= 0).length
  const expired = store.stock.reduce((s, r) => s + (r.expired ?? 0), 0)

  const totalDeliveries = store.deliveries.length
  const pendingDeliveries = store.deliveries.filter((d) =>
    ['pending', 'scheduled', 'preparing'].includes(d.status),
  ).length
  const inProcess = store.deliveries.filter((d) =>
    ['dispatched', 'in_transit', 'in_process'].includes(d.status),
  ).length
  const partial = store.deliveries.filter((d) =>
    ['partially_delivered', 'partial'].includes(d.status),
  ).length
  const completed = store.deliveries.filter((d) =>
    ['delivered', 'completed'].includes(d.status),
  ).length
  const delayed = store.deliveries.filter((d) =>
    ['exception', 'delayed'].includes(d.status as string),
  ).length
  const returned = store.deliveries.filter((d) =>
    ['returned'].includes(d.status as string),
  ).length

  const summaryByRole: Record<string, string> = {
    owner:
      'Central overview of procurement, tenders, stock, and deliveries across Saru International.',
    tender_manager: 'Tender pipeline, upcoming deadlines, CDR status, and award decisions.',
    procurement_officer: 'Purchase orders, transit shipments, letters of credit, and supplier fulfilment.',
    inventory_manager: 'Stock in hand, transit arrivals, low-stock alerts, and delivery readiness.',
    accounts_officer: 'Expense approvals, CDR financials, and LC payment status.',
    auditor: 'Read-only operational overview for audit and compliance review.',
  }

  return {
    role,
    generatedAt: new Date().toISOString(),
    summary: summaryByRole[role] ?? summaryByRole.owner,
    filters: { period: 'month' },
    sections: [
      {
        id: 'tender',
        title: 'Tender dashboard',
        description: 'Participation, evaluation, award, and deadline status across all tenders.',
        kpis: [
          kpi('total-tenders', 'Total tenders', totalTenders),
          kpi('new-tenders', 'New tenders', newTenders),
          kpi('applied', 'Applied tenders', applied),
          kpi('under-process', 'Under-process', underProcess),
          kpi('accepted', 'Accepted', accepted),
          kpi('rejected', 'Rejected', rejected),
          kpi('awarded', 'Awarded', awarded),
          kpi('non-awarded', 'Non-awarded', rejected),
          kpi('pending-decision', 'Pending decisions', pendingDecision),
          kpi('upcoming-deadlines', 'Upcoming deadlines', Math.min(totalTenders, 4)),
        ],
      },
      {
        id: 'stock',
        title: 'Stock dashboard',
        description: 'Registered products, availability, transit, and exception stock.',
        kpis: [
          kpi('products', 'Registered products', totalProducts),
          kpi('available', 'Available stock', available),
          kpi('on-hand', 'Stock in hand', onHand),
          kpi('in-transit', 'Stock in transit', inTransit),
          kpi('reserved', 'Reserved stock', reserved),
          kpi('low-stock', 'Low-stock alerts', lowStock, { hint: 'Available < 500' }),
          kpi('out-of-stock', 'Out of stock', outOfStock),
          kpi('damaged', 'Damaged stock', damaged),
          kpi('expired', 'Expired products', expired),
        ],
      },
      {
        id: 'delivery',
        title: 'Delivery dashboard',
        description: 'Outbound supply and delivery performance after purchase order fulfilment.',
        kpis: [
          kpi('total-deliveries', 'Total deliveries', totalDeliveries),
          kpi('pending', 'Pending deliveries', pendingDeliveries),
          kpi('in-process', 'In-process', inProcess),
          kpi('partial', 'Partially delivered', partial),
          kpi('completed', 'Completed', completed),
          kpi('delayed', 'Delayed', delayed),
          kpi('returned', 'Returned', returned),
        ],
      },
    ],
    upcomingDeadlines: store.tenders
      .slice()
      .sort((a, b) => +new Date(a.submissionDeadline) - +new Date(b.submissionDeadline))
      .slice(0, 6)
      .map((t) => ({
        id: t.id,
        title: t.title,
        reference: t.tenderNumber,
        dueDate: t.submissionDeadline,
        type: 'tender',
        severity: 'high' as const,
      })),
    recentActivity: store.auditLogs.slice(0, 8).map((a) => ({
      id: a.id,
      actor: a.user,
      action: a.action,
      timestamp: a.timestamp,
      module: a.module,
      result: a.result,
      details: a.details,
    })),
  }
}

export const dashboardHandlers = [
  http.get(`${API}/dashboard`, async () => {
    await delay()
    const session = getMockSession()
    if (!session) {
      return HttpResponse.json(
        { statusCode: 401, message: 'No active session', error: 'Unauthorized' } satisfies ApiErrorBody,
        { status: 401 },
      )
    }
    return HttpResponse.json(buildDashboard(session.user.role))
  }),
]

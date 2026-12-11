import { api } from '@/services/api/client'
import type { DashboardKpi, DashboardPayload, DashboardSection } from '../types'

function kpi(id: string, label: string, value: number, hint?: string): DashboardKpi {
  return {
    id,
    label,
    value,
    formattedValue: Number.isInteger(value)
      ? value.toLocaleString('en-PK')
      : value.toLocaleString('en-PK', { maximumFractionDigits: 1 }),
    hint,
  }
}

function pickKpi(list: DashboardKpi[] | undefined, id: string): number {
  return list?.find((item) => item.id === id)?.value ?? 0
}

/** Adapt legacy flat dashboard payloads (pre-sections) to the current UI contract. */
function normalizeDashboard(raw: Record<string, unknown>): DashboardPayload {
  const existing = raw.sections
  if (Array.isArray(existing) && existing.length > 0) {
    return raw as unknown as DashboardPayload
  }

  const flat = (raw.kpis as DashboardKpi[] | undefined) ?? []
  const sections: DashboardSection[] = [
    {
      id: 'tender',
      title: 'Tender dashboard',
      description: 'Participation, evaluation, award, and deadline status across all tenders.',
      kpis: [
        kpi('total-tenders', 'Total tenders', pickKpi(flat, 'tenders')),
        kpi('new-tenders', 'New tenders', 0),
        kpi('applied', 'Applied tenders', 0),
        kpi('under-process', 'Under-process', 0),
        kpi('accepted', 'Accepted', 0),
        kpi('rejected', 'Rejected', 0),
        kpi('awarded', 'Awarded', pickKpi(flat, 'contracts')),
        kpi('non-awarded', 'Non-awarded', 0),
        kpi('pending-decision', 'Pending decisions', 0),
        kpi('upcoming-deadlines', 'Upcoming deadlines', 0),
      ],
    },
    {
      id: 'stock',
      title: 'Stock dashboard',
      description: 'Registered products, availability, transit, and exception stock.',
      kpis: [
        kpi('products', 'Registered products', pickKpi(flat, 'products')),
        kpi('available', 'Available stock', 0),
        kpi('on-hand', 'Stock in hand', 0),
        kpi('in-transit', 'Stock in transit', pickKpi(flat, 'imports')),
        kpi('reserved', 'Reserved stock', 0),
        kpi(
          'low-stock',
          'Low-stock alerts',
          pickKpi(flat, 'low_stock'),
          flat.find((item) => item.id === 'low_stock')?.hint,
        ),
        kpi('out-of-stock', 'Out of stock', 0),
        kpi('damaged', 'Damaged stock', 0),
        kpi('expired', 'Expired products', 0),
      ],
    },
    {
      id: 'delivery',
      title: 'Delivery dashboard',
      description: 'Outbound supply and delivery performance after purchase order fulfilment.',
      kpis: [
        kpi('total-deliveries', 'Total deliveries', pickKpi(flat, 'deliveries')),
        kpi('pending', 'Pending deliveries', pickKpi(flat, 'deliveries')),
        kpi('in-process', 'In-process', 0),
        kpi('partial', 'Partially delivered', 0),
        kpi('completed', 'Completed', 0),
        kpi('delayed', 'Delayed', 0),
        kpi('returned', 'Returned', 0),
      ],
    },
  ]

  return {
    role: String(raw.role ?? 'user'),
    generatedAt: String(raw.generatedAt ?? new Date().toISOString()),
    summary: String(
      raw.summary ??
        'Live operations snapshot from the central Saru International database.',
    ),
    filters: (raw.filters as DashboardPayload['filters']) ?? { period: 'all' },
    sections,
    upcomingDeadlines: Array.isArray(raw.upcomingDeadlines)
      ? (raw.upcomingDeadlines as DashboardPayload['upcomingDeadlines'])
      : [],
    recentActivity: Array.isArray(raw.recentActivity)
      ? (raw.recentActivity as DashboardPayload['recentActivity'])
      : [],
  }
}

export async function fetchDashboard(signal?: AbortSignal) {
  const raw = await api.get<Record<string, unknown>>('/dashboard', { signal })
  return normalizeDashboard(raw)
}

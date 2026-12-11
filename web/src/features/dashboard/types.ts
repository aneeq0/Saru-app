export interface DashboardKpi {
  id: string
  label: string
  value: number
  formattedValue: string
  hint?: string
  delta?: string
  deltaTone?: 'up' | 'down' | 'flat'
}

/** Kept for legacy chart helpers still in the tree. */
export interface DashboardChartPoint {
  label: string
  value: number
  secondary?: number
}

export interface DashboardSparkPoint {
  label: string
  value: number
}

export interface DashboardModulePulse {
  id: string
  label: string
  value: string
  detail: string
  href: string
  tone: 'navy' | 'teal' | 'amber' | 'danger'
}

export interface DashboardFilterState {
  period: 'all' | 'date' | 'month' | 'year' | 'custom'
  dateFrom?: string
  dateTo?: string
  timeFrom?: string
  timeTo?: string
  tenderId?: string
  supplierId?: string
  productId?: string
  purchaseOrderId?: string
  status?: string
}

export interface DashboardSection {
  id: 'tender' | 'stock' | 'delivery'
  title: string
  description: string
  kpis: DashboardKpi[]
}

export interface DashboardDeadlineItem {
  id: string
  title: string
  reference: string
  dueDate: string
  type: string
  severity?: 'critical' | 'high' | 'medium' | 'low'
}

export interface DashboardActivityItem {
  id: string
  actor: string
  action: string
  timestamp: string
  module: string
  result?: string
  details?: string
}

export interface DashboardPayload {
  role: string
  generatedAt: string
  summary: string
  filters: DashboardFilterState
  sections: DashboardSection[]
  upcomingDeadlines: DashboardDeadlineItem[]
  recentActivity: DashboardActivityItem[]
}

export type DatePeriodPreset = 'all' | 'date' | 'month' | 'year' | 'custom'

export type DateTimeFilterValue = {
  period: DatePeriodPreset
  dateFrom?: string
  dateTo?: string
  timeFrom?: string
  timeTo?: string
}

export const EMPTY_DATE_TIME_FILTER: DateTimeFilterValue = {
  period: 'all',
}

function startOfLocalDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0)
}

function endOfLocalDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)
}

function parseDateOnly(value?: string): Date | null {
  if (!value) return null
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

function applyTime(base: Date, time?: string, end = false): Date {
  const next = new Date(base)
  if (!time) {
    if (end) next.setHours(23, 59, 59, 999)
    else next.setHours(0, 0, 0, 0)
    return next
  }
  const [hh, mm] = time.split(':').map(Number)
  next.setHours(hh || 0, mm || 0, end ? 59 : 0, end ? 999 : 0)
  return next
}

/** Resolve the active from/to Date bounds for a filter value. */
export function resolveDateTimeBounds(filter: DateTimeFilterValue): {
  from?: Date
  to?: Date
} {
  const now = new Date()

  if (filter.period === 'all') {
    return {}
  }

  if (filter.period === 'date') {
    const day = startOfLocalDay(now)
    return {
      from: applyTime(day, filter.timeFrom, false),
      to: applyTime(day, filter.timeTo, true),
    }
  }

  if (filter.period === 'month') {
    const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0)
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
    return {
      from: applyTime(from, filter.timeFrom, false),
      to: applyTime(endOfLocalDay(to), filter.timeTo, true),
    }
  }

  if (filter.period === 'year') {
    const from = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0)
    const to = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999)
    return {
      from: applyTime(from, filter.timeFrom, false),
      to: applyTime(to, filter.timeTo, true),
    }
  }

  // custom
  const fromDate = parseDateOnly(filter.dateFrom)
  const toDate = parseDateOnly(filter.dateTo)
  return {
    from: fromDate ? applyTime(fromDate, filter.timeFrom, false) : undefined,
    to: toDate ? applyTime(toDate, filter.timeTo, true) : undefined,
  }
}

export function isWithinDateTimeFilter(
  iso: string | Date | null | undefined,
  filter: DateTimeFilterValue,
): boolean {
  if (!iso) return filter.period === 'all'
  if (filter.period === 'all' && !filter.timeFrom && !filter.timeTo) return true

  const value = typeof iso === 'string' ? new Date(iso) : iso
  if (Number.isNaN(value.getTime())) return filter.period === 'all'

  const { from, to } = resolveDateTimeBounds(filter)
  if (from && value < from) return false
  if (to && value > to) return false

  // When period is all but time window is set, compare clock time only.
  if (filter.period === 'all' && (filter.timeFrom || filter.timeTo)) {
    const minutes = value.getHours() * 60 + value.getMinutes()
    if (filter.timeFrom) {
      const [h, m] = filter.timeFrom.split(':').map(Number)
      if (minutes < (h || 0) * 60 + (m || 0)) return false
    }
    if (filter.timeTo) {
      const [h, m] = filter.timeTo.split(':').map(Number)
      if (minutes > (h || 0) * 60 + (m || 0)) return false
    }
  }

  return true
}

export function dateTimeFilterLabel(filter: DateTimeFilterValue): string {
  const parts: string[] = []
  if (filter.period === 'custom') {
    if (filter.dateFrom || filter.dateTo) {
      parts.push(`${filter.dateFrom || '…'} → ${filter.dateTo || '…'}`)
    }
  } else if (filter.period !== 'all') {
    parts.push(`${filter.period}-wise`)
  }
  if (filter.timeFrom || filter.timeTo) {
    parts.push(`${filter.timeFrom || '00:00'}–${filter.timeTo || '23:59'}`)
  }
  return parts.join(' · ') || 'All time'
}

import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/services/api/query-keys'
import { getReportCatalog, runReport } from '../api/reports-api'
import type { ReportFilters } from '../lib/build-report-rows'
import { REPORT_DEFINITIONS } from '../lib/report-definitions'

export function useReportCatalog() {
  return useQuery({
    queryKey: queryKeys.reports.catalog,
    queryFn: ({ signal }) => getReportCatalog(signal),
    select: (res) => {
      const remote = res.data ?? []
      if (remote.length >= REPORT_DEFINITIONS.length) return remote
      // Prefer full local catalog so every card is available even if API is partial.
      return REPORT_DEFINITIONS.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        module: r.category.toLowerCase(),
        formats: ['pdf', 'xlsx'] as const,
      }))
    },
  })
}

export function useReportRun(reportId: string, filters: ReportFilters, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.reports.all, 'run', reportId, filters],
    queryFn: ({ signal }) => runReport(reportId, filters, signal),
    enabled: Boolean(reportId) && enabled,
  })
}

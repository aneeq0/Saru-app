import { Link } from 'react-router-dom'
import { FileSpreadsheet, FileText } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { REPORT_DEFINITIONS } from '../lib/report-definitions'

const categoryStyles: Record<string, string> = {
  Tender: 'border border-navy/20 bg-navy/10 text-navy',
  Procurement: 'border border-teal/30 bg-teal-soft text-teal-hover',
  Inventory: 'border border-amber/30 bg-amber/15 text-amber',
  Financial: 'border border-info/25 bg-info/15 text-info',
}

export default function ReportsCatalogPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Open any report to filter live data, preview results, and export PDF or Excel."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {REPORT_DEFINITIONS.map((report) => (
          <Card key={report.id} className="flex min-w-0 flex-col transition hover:border-teal/40">
            <CardHeader className="flex flex-row items-start gap-3 space-y-0 pb-3">
              <div className="rounded-lg bg-muted p-2 text-teal">
                <FileSpreadsheet className="h-5 w-5" aria-hidden />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-base leading-snug">
                  <Link to={`/reports/${report.id}`} className="hover:text-teal hover:underline">
                    {report.name}
                  </Link>
                </CardTitle>
                <p className="mt-1 text-sm text-text-secondary">{report.description}</p>
              </div>
            </CardHeader>
            <CardContent className="mt-auto space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold uppercase tracking-wide ${categoryStyles[report.category] ?? 'bg-muted text-text-secondary'}`}
                >
                  {report.category}
                </span>
                <span className="text-text-secondary">
                  Formats: {report.formats.map((f) => f.toUpperCase()).join(', ')}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="flex-1 sm:flex-none">
                  <Link to={`/reports/${report.id}`}>
                    <FileText className="mr-1.5 size-3.5" />
                    Open report
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="flex-1 sm:flex-none">
                  <Link to={`/reports/${report.id}?export=excel`}>Export Excel</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

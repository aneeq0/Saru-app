import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, FileSpreadsheet, Printer, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { ErrorState } from '@/components/shared/error-state'
import { LoadingSkeleton } from '@/components/shared/loading-skeleton'
import { ResponsiveRecords } from '@/components/shared/responsive-records'
import { SearchInput } from '@/components/shared/search-input'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DEFAULT_PRODUCT_OPTIONS,
  DEFAULT_PURCHASE_ORDER_OPTIONS,
  DEFAULT_SUPPLIER_OPTIONS,
  DEFAULT_TENDER_OPTIONS,
  EMPTY_DATA_FILTER,
  type DataFilterValue,
} from '@/features/shared/data-filter'
import { EMPTY_DATE_TIME_FILTER, type DateTimeFilterValue } from '@/features/shared/date-range'
import { formatDateTime } from '@/lib/format'
import { useReportRun } from '../hooks/use-reports'
import { reportFilterLabel, type ReportFilters } from '../lib/build-report-rows'
import { downloadCsv, downloadExcel, openPrintablePdf, type ExportRow } from '../lib/export-utils'
import { getReportDefinition } from '../lib/report-definitions'

type PreviewRow = ExportRow & { __rowId: string }

function ReportPreviewTable({
  columns,
  rows,
}: {
  columns: Array<{ key: string; header: string }>
  rows: ExportRow[]
}) {
  const items: PreviewRow[] = rows.map((row, index) => ({ ...row, __rowId: String(index) }))

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="text-base">Preview</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ResponsiveRecords
          items={items}
          getKey={(row) =>
            String(row.reference ?? row.number ?? row.sku ?? row.deliveryNumber ?? row.__rowId)
          }
          emptyMessage="No rows match the selected filters."
          columns={columns.map((col) => ({
            header: col.header,
            cell: (row: PreviewRow) => {
              const value = row[col.key]
              if (col.key === 'status' && value != null) {
                return <StatusBadge status={String(value)} />
              }
              return value == null || value === '' ? '—' : String(value)
            },
          }))}
        />
      </CardContent>
    </Card>
  )
}

export default function ReportDetailPage() {
  const { reportId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const definition = getReportDefinition(reportId)

  const [dateFilter, setDateFilter] = useState<DateTimeFilterValue>(EMPTY_DATE_TIME_FILTER)
  const [dataFilter, setDataFilter] = useState<DataFilterValue>({
    ...EMPTY_DATA_FILTER,
    status: searchParams.get('status') || undefined,
  })
  const [search, setSearch] = useState('')

  const filters = useMemo<ReportFilters>(
    () => ({
      dateFilter,
      period: dateFilter.period,
      status: dataFilter.status || undefined,
      tenderId: dataFilter.tenderId,
      supplierId: dataFilter.supplierId,
      productId: dataFilter.productId,
      purchaseOrderId: dataFilter.purchaseOrderId,
      search: search || undefined,
    }),
    [dateFilter, dataFilter, search],
  )

  const query = useReportRun(reportId, filters, Boolean(definition))

  useEffect(() => {
    const exportFormat = searchParams.get('export')
    if (!exportFormat || !query.data?.rows.length) return
    try {
      if (exportFormat === 'excel' || exportFormat === 'xlsx' || exportFormat === 'csv') {
        handleExport(exportFormat === 'csv' ? 'csv' : 'excel')
      } else if (exportFormat === 'pdf') {
        handleExport('pdf')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Export failed')
    } finally {
      const next = new URLSearchParams(searchParams)
      next.delete('export')
      setSearchParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data, searchParams])

  if (!definition) {
    return (
      <div className="space-y-4">
        <PageHeader title="Report not found" description="This report id is not in the catalog." />
        <Button asChild variant="outline">
          <Link to="/reports">Back to reports</Link>
        </Button>
      </div>
    )
  }

  function handleExport(format: 'pdf' | 'excel' | 'csv') {
    if (!query.data) return
    const stamp = new Date().toISOString().slice(0, 10)
    const base = `${definition!.id}-${stamp}`
    const filterLabel = reportFilterLabel(filters)

    if (format === 'pdf') {
      openPrintablePdf(definition!.name, query.data.columns, query.data.rows, {
        generatedAt: formatDateTime(query.data.generatedAt),
        filters: filterLabel,
      })
      toast.success('PDF preview opened — use Print / Save as PDF')
      return
    }
    if (format === 'csv') {
      downloadCsv(base, query.data.columns, query.data.rows)
      toast.success('CSV downloaded')
      return
    }
    downloadExcel(base, query.data.columns, query.data.rows)
    toast.success('Excel file downloaded')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Reports"
        title={definition.name}
        description={definition.description}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button variant="outline" asChild className="w-full sm:w-auto">
              <Link to="/reports">
                <ArrowLeft className="mr-1.5 size-4" />
                All reports
              </Link>
            </Button>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw className={`mr-1.5 size-4 ${query.isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        }
      />

      <DateTimeFilterBar value={dateFilter} onChange={setDateFilter} />
      <DataFilterBar
        value={dataFilter}
        onChange={setDataFilter}
        showTender
        showSupplier
        showProduct
        showPurchaseOrder
        tenderOptions={DEFAULT_TENDER_OPTIONS}
        supplierOptions={DEFAULT_SUPPLIER_OPTIONS}
        productOptions={DEFAULT_PRODUCT_OPTIONS}
        purchaseOrderOptions={DEFAULT_PURCHASE_ORDER_OPTIONS}
        statusOptions={definition.statusOptions ?? []}
        showStatus={Boolean(definition.statusOptions?.length)}
      />

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Search</CardTitle>
        </CardHeader>
        <CardContent>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search report rows…"
            className="w-full"
          />
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => handleExport('pdf')} disabled={!query.data?.rows.length}>
          <Printer className="mr-1.5 size-4" />
          Export PDF
        </Button>
        <Button
          variant="outline"
          onClick={() => handleExport('excel')}
          disabled={!query.data?.rows.length}
        >
          <FileSpreadsheet className="mr-1.5 size-4" />
          Export Excel
        </Button>
        <Button
          variant="outline"
          onClick={() => handleExport('csv')}
          disabled={!query.data?.rows.length}
        >
          <Download className="mr-1.5 size-4" />
          Export CSV
        </Button>
        {query.data ? (
          <p className="ml-auto text-sm text-text-secondary">
            {query.data.summary.totalRows} rows · Generated {formatDateTime(query.data.generatedAt)}
          </p>
        ) : null}
      </div>

      {query.isLoading ? <LoadingSkeleton rows={8} /> : null}
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : null}

      {query.data ? (
        <ReportPreviewTable
          columns={query.data.columns}
          rows={query.data.rows}
        />
      ) : null}
    </div>
  )
}

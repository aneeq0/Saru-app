import type { ExportRow } from './export-utils'
import { matchesDataFilter } from '@/features/shared/data-filter'
import {
  dateTimeFilterLabel,
  isWithinDateTimeFilter,
  type DateTimeFilterValue,
} from '@/features/shared/date-range'
import { LINKED } from '@/features/shared/linked-workflow'
import type {
  Delivery,
  ImportShipment,
  StockBalance,
  Supplier,
  Tender,
} from '@/types/entities'

export type ReportFilters = {
  dateFilter?: DateTimeFilterValue
  /** @deprecated Prefer dateFilter — kept for label compatibility */
  period?: DateTimeFilterValue['period']
  status?: string
  tenderId?: string
  supplierId?: string
  productId?: string
  purchaseOrderId?: string
  search?: string
}

function resolveDateFilter(filters: ReportFilters): DateTimeFilterValue {
  if (filters.dateFilter) return filters.dateFilter
  return { period: filters.period ?? 'all' }
}

function inPeriod(iso: string | undefined, filters: ReportFilters) {
  return isWithinDateTimeFilter(iso, resolveDateFilter(filters))
}

function money(value: number | null | undefined, currency = 'PKR') {
  if (value == null) return '—'
  return `${currency} ${value.toLocaleString('en-PK')}`
}

function matchesSearch(row: ExportRow, search?: string) {
  if (!search?.trim()) return true
  const q = search.trim().toLowerCase()
  return Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(q))
}

export function reportFilterLabel(filters: ReportFilters): string {
  const parts: string[] = []
  const dateLabel = dateTimeFilterLabel(resolveDateFilter(filters))
  if (dateLabel !== 'All time') parts.push(dateLabel)
  if (filters.tenderId) parts.push(`tender=${filters.tenderId}`)
  if (filters.supplierId) parts.push(`supplier=${filters.supplierId}`)
  if (filters.productId) parts.push(`product=${filters.productId}`)
  if (filters.purchaseOrderId) parts.push(`po=${filters.purchaseOrderId}`)
  if (filters.status) parts.push(`status=${filters.status}`)
  if (filters.search) parts.push(`search=${filters.search}`)
  return parts.join(', ') || 'None'
}

function matchesReportData(
  filters: ReportFilters,
  fields: {
    tender?: string | null
    supplier?: string | null
    product?: string | null
    purchaseOrder?: string | null
    status?: string | null
  },
) {
  return matchesDataFilter(
    {
      tenderId: filters.tenderId,
      supplierId: filters.supplierId,
      productId: filters.productId,
      purchaseOrderId: filters.purchaseOrderId,
      status: filters.status,
    },
    fields,
  )
}

export function buildTenderParticipationRows(
  tenders: Tender[],
  filters: ReportFilters,
): ExportRow[] {
  return tenders
    .filter((t) => inPeriod(t.submissionDeadline || t.createdAt, filters))
    .filter((t) =>
      matchesReportData(filters, { tender: t.tenderNumber, status: t.stage }),
    )
    .map((t) => ({
      reference: t.tenderNumber,
      title: t.title,
      status: t.stage,
      department: t.departmentName,
      deadline: t.submissionDeadline?.slice(0, 10) ?? '—',
      estimatedValue: money(t.estimatedValue, t.currency),
    }))
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildTenderFinancialRows(tenders: Tender[], filters: ReportFilters): ExportRow[] {
  return tenders
    .filter((t) => inPeriod(t.createdAt, filters))
    .filter((t) =>
      matchesReportData(filters, { tender: t.tenderNumber, status: t.stage }),
    )
    .map((t) => {
      const isPrimary = t.id === LINKED.tender.id || t.tenderNumber === LINKED.tender.number
      const estimated = t.estimatedValue ?? 0
      return {
        reference: t.tenderNumber,
        title: t.title,
        estimatedValue: money(estimated, t.currency),
        cdrAmount: money(isPrimary ? 500_000 : Math.round(estimated * 0.02), t.currency),
        quotedValue: money(isPrimary ? 31_450_000 : Math.round(estimated * 0.98), t.currency),
        status: t.stage,
      }
    })
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildPurchaseOrderRows(
  rows: Array<{
    id: string
    number: string
    supplier: string
    tender: string
    status: string
    totalAmount: string
    expectedDelivery: string
  }>,
  filters: ReportFilters,
): ExportRow[] {
  return rows
    .filter((r) => inPeriod(r.expectedDelivery, filters))
    .filter((r) =>
      matchesReportData(filters, {
        tender: r.tender,
        supplier: r.supplier,
        purchaseOrder: r.number,
        status: r.status,
      }),
    )
    .map((r) => ({
      number: r.number,
      supplier: r.supplier,
      tender: r.tender,
      status: r.status,
      totalAmount: r.totalAmount,
      expectedDelivery: r.expectedDelivery,
    }))
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildSupplierPerformanceRows(
  suppliers: Supplier[],
  filters: ReportFilters,
): ExportRow[] {
  return suppliers
    .filter((s) =>
      matchesReportData(filters, { supplier: s.name, status: String(s.status) }),
    )
    .map((s) => ({
      code: s.code,
      name: s.name,
      country: s.country,
      onTimeRate:
        s.onTimeDeliveryRate != null
          ? `${(s.onTimeDeliveryRate * 100).toFixed(1)}%`
          : '—',
      discrepancyRate:
        s.discrepancyRate != null ? `${(s.discrepancyRate * 100).toFixed(1)}%` : '—',
      status: s.status,
    }))
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildDeliveryPerformanceRows(
  deliveries: Delivery[],
  filters: ReportFilters,
): ExportRow[] {
  return deliveries
    .filter((d) => inPeriod(d.scheduledDate || d.createdAt, filters))
    .map((d) => {
      const delayed =
        !['delivered', 'acknowledged', 'cancelled', 'returned'].includes(d.status) &&
        new Date(d.scheduledDate) < new Date()
      const status = delayed ? 'delayed' : d.status
      return {
        deliveryNumber: d.deliveryNumber,
        reference: d.contractNumber,
        destination: d.destination,
        scheduledDate: d.scheduledDate?.slice(0, 10) ?? '—',
        status,
        itemCount: d.itemCount,
      }
    })
    .filter((row) =>
      matchesReportData(filters, {
        tender: row.reference,
        purchaseOrder: row.deliveryNumber,
        status: String(row.status),
      }),
    )
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildStockSummaryRows(stock: StockBalance[], filters: ReportFilters): ExportRow[] {
  return stock
    .map((s) => {
      let status = 'available'
      if (s.available <= 0) status = 'out_of_stock'
      else if (s.available < 500) status = 'low_stock'
      if ((s.damaged ?? 0) > 0 && filters.status === 'damaged') status = 'damaged'
      return {
        sku: s.sku,
        productName: s.productName,
        warehouseName: s.warehouseName,
        available: s.available,
        reserved: s.reserved,
        damaged: s.damaged ?? 0,
        status,
      }
    })
    .filter((row) =>
      matchesReportData(filters, {
        product: `${row.sku} ${row.productName}`,
        status: String(row.status),
      }),
    )
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildStockTransitRows(
  shipments: ImportShipment[],
  filters: ReportFilters,
): ExportRow[] {
  return shipments
    .filter((s) => inPeriod(s.expectedArrival || s.createdAt, filters))
    .filter((s) =>
      matchesReportData(filters, {
        supplier: s.supplierName,
        status: s.status,
      }),
    )
    .map((s) => ({
      reference: s.reference,
      supplierName: s.supplierName,
      status: s.status,
      shippingMethod: s.shippingMethod ?? '—',
      expectedArrival: s.expectedArrival?.slice(0, 10) ?? '—',
      totalValue: money(s.totalValue),
    }))
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildExpenseRows(
  rows: Array<{
    reference: string
    category: string
    relatedTo: string
    amount: string
    status: string
    expenseDate: string
  }>,
  filters: ReportFilters,
): ExportRow[] {
  return rows
    .filter((r) => inPeriod(r.expenseDate, filters))
    .filter((r) =>
      matchesReportData(filters, {
        tender: r.relatedTo,
        purchaseOrder: r.relatedTo,
        status: r.status,
      }),
    )
    .map((r) => ({ ...r }))
    .filter((row) => matchesSearch(row, filters.search))
}

export function buildCdrRows(
  rows: Array<{
    reference: string
    bank: string
    tender: string
    amount: string
    status: string
    expiryDate: string
  }>,
  filters: ReportFilters,
): ExportRow[] {
  return rows
    .filter((r) => inPeriod(r.expiryDate, filters))
    .filter((r) =>
      matchesReportData(filters, {
        tender: r.tender,
        status: r.status,
      }),
    )
    .map((r) => ({ ...r }))
    .filter((row) => matchesSearch(row, filters.search))
}

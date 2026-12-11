import { api } from '@/services/api/client'
import { listDeliveries } from '@/features/deliveries/api/deliveries-api'
import { listImports } from '@/features/imports/api/imports-api'
import { listStock } from '@/features/inventory/api/inventory-api'
import { listSuppliers } from '@/features/suppliers/api/suppliers-api'
import { listTenders } from '@/features/tenders/api/tenders-api'
import { LINKED } from '@/features/shared/linked-workflow'
import type { ReportCatalogItem } from '@/types/entities'
import {
  buildCdrRows,
  buildDeliveryPerformanceRows,
  buildExpenseRows,
  buildPurchaseOrderRows,
  buildStockSummaryRows,
  buildStockTransitRows,
  buildSupplierPerformanceRows,
  buildTenderFinancialRows,
  buildTenderParticipationRows,
  type ReportFilters,
} from '../lib/build-report-rows'
import { getReportDefinition, REPORT_DEFINITIONS } from '../lib/report-definitions'
import type { ExportRow } from '../lib/export-utils'

export interface ReportCatalogResponse {
  data: ReportCatalogItem[]
}

export interface ReportRunResult {
  reportId: string
  name: string
  generatedAt: string
  columns: Array<{ key: string; header: string }>
  rows: ExportRow[]
  summary: {
    totalRows: number
    filters: ReportFilters
  }
}

export function getReportCatalog(signal?: AbortSignal) {
  return api.get<ReportCatalogResponse>('/reports/catalog', { signal }).catch(() => ({
    data: REPORT_DEFINITIONS.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      module: r.category.toLowerCase(),
      formats: ['pdf', 'xlsx'] as const,
    })),
  }))
}

export async function runReport(
  reportId: string,
  filters: ReportFilters = {},
  signal?: AbortSignal,
): Promise<ReportRunResult> {
  const definition = getReportDefinition(reportId)
  if (!definition) {
    throw new Error(`Unknown report: ${reportId}`)
  }

  const listParams = { page: 1, pageSize: 200 }
  let rows: ExportRow[] = []

  switch (reportId) {
    case 'tender-participation': {
      const res = await listTenders(listParams, signal)
      rows = buildTenderParticipationRows(res.data, filters)
      break
    }
    case 'tender-financial': {
      const res = await listTenders(listParams, signal)
      rows = buildTenderFinancialRows(res.data, filters)
      break
    }
    case 'purchase-orders': {
      rows = buildPurchaseOrderRows(
        [
          {
            id: LINKED.purchaseOrder.id,
            number: LINKED.purchaseOrder.number,
            supplier: LINKED.supplier.name,
            tender: LINKED.tender.number,
            status: 'Issued',
            totalAmount: 'PKR 4,250,000',
            expectedDelivery: '2026-04-18',
          },
          {
            id: 'po-2',
            number: 'PO-2026-0002',
            supplier: 'Emirates Health Trading',
            tender: 'TND-JPMC-2025-018',
            status: 'Pending approval',
            totalAmount: 'PKR 1,180,000',
            expectedDelivery: '2026-05-02',
          },
          {
            id: 'po-3',
            number: 'PO-2026-0003',
            supplier: 'SinoCare Export Co.',
            tender: 'TND-SKMCH-2025-009',
            status: 'Completed',
            totalAmount: 'PKR 2,640,000',
            expectedDelivery: '2026-03-20',
          },
        ],
        filters,
      )
      break
    }
    case 'supplier-performance': {
      const res = await listSuppliers(listParams, signal)
      rows = buildSupplierPerformanceRows(res.data, filters)
      break
    }
    case 'delivery-performance': {
      const res = await listDeliveries(listParams, signal)
      rows = buildDeliveryPerformanceRows(res.data, filters)
      break
    }
    case 'stock-summary': {
      const res = await listStock(listParams, signal)
      rows = buildStockSummaryRows(res.data, filters)
      break
    }
    case 'stock-transit': {
      const res = await listImports(listParams, signal)
      rows = buildStockTransitRows(res.data, filters)
      break
    }
    case 'expenses': {
      rows = buildExpenseRows(
        [
          {
            reference: 'EXP-2026-0041',
            category: 'Tender fees',
            relatedTo: LINKED.tender.number,
            amount: 'PKR 25,000',
            status: 'Paid',
            expenseDate: '2026-03-02',
          },
          {
            reference: 'EXP-2026-0042',
            category: 'CDR charges',
            relatedTo: LINKED.cdr.number,
            amount: 'PKR 12,500',
            status: 'Pending approval',
            expenseDate: '2026-03-08',
          },
          {
            reference: 'EXP-2026-0043',
            category: 'Transportation',
            relatedTo: LINKED.purchaseOrder.number,
            amount: 'PKR 85,000',
            status: 'Approved',
            expenseDate: '2026-03-12',
          },
          {
            reference: 'EXP-2026-0044',
            category: 'Warehouse',
            relatedTo: LINKED.shipment.number,
            amount: 'PKR 18,000',
            status: 'Paid',
            expenseDate: '2026-03-28',
          },
        ],
        filters,
      )
      break
    }
    case 'cdr-financial': {
      rows = buildCdrRows(
        [
          {
            reference: LINKED.cdr.number,
            bank: 'Habib Bank Limited',
            tender: LINKED.tender.number,
            amount: 'PKR 500,000',
            status: 'Active',
            expiryDate: '2026-06-30',
          },
          {
            reference: 'CDR-UBL-22019',
            bank: 'United Bank Limited',
            tender: 'TND-JPMC-2025-018',
            amount: 'PKR 250,000',
            status: 'Refunded',
            expiryDate: '2026-05-15',
          },
          {
            reference: 'CDR-MCB-2025-2201',
            bank: 'MCB Bank',
            tender: 'TND-CMH-2025-011',
            amount: 'PKR 875,000',
            status: 'Released',
            expiryDate: '2025-12-01',
          },
        ],
        filters,
      )
      break
    }
    default:
      rows = []
  }

  return {
    reportId,
    name: definition.name,
    generatedAt: new Date().toISOString(),
    columns: definition.columns,
    rows,
    summary: {
      totalRows: rows.length,
      filters,
    },
  }
}

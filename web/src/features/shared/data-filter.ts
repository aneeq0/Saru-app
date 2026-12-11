import { LINKED } from '@/features/shared/linked-workflow'

export type DataFilterValue = {
  tenderId?: string
  supplierId?: string
  productId?: string
  purchaseOrderId?: string
  status?: string
}

export const EMPTY_DATA_FILTER: DataFilterValue = {}

export const DEFAULT_TENDER_OPTIONS = [
  { value: LINKED.tender.id, label: LINKED.tender.number },
  { value: 'tnd-jpmc', label: 'TND-JPMC-2025-024' },
]

export const DEFAULT_SUPPLIER_OPTIONS = [
  { value: LINKED.supplier.id, label: LINKED.supplier.name },
  { value: 'sup-002', label: 'Emirates Health Trading' },
  { value: 'sup-003', label: 'SinoCare Export Co.' },
]

export const DEFAULT_PRODUCT_OPTIONS = [
  { value: LINKED.product.id, label: `${LINKED.product.sku} — ${LINKED.product.name}` },
  { value: 'OI-K-12', label: 'OI-K-12 — Orthopedic Implant Kit' },
  { value: 'IV-22G', label: 'IV-22G — IV Cannula 22G' },
]

export const DEFAULT_PURCHASE_ORDER_OPTIONS = [
  { value: LINKED.purchaseOrder.id, label: LINKED.purchaseOrder.number },
  { value: 'po-2', label: 'PO-2026-0002' },
]

/** Resolve common demo identifiers so filters match either id or display label. */
export function matchesDataToken(
  haystack: string | null | undefined,
  selected?: string,
  aliases: Record<string, string[]> = {},
): boolean {
  if (!selected) return true
  if (!haystack) return false
  const needle = selected.trim().toLowerCase()
  const value = haystack.trim().toLowerCase()
  if (value === needle || value.includes(needle) || needle.includes(value)) return true
  const aliasList = aliases[selected] ?? []
  return aliasList.some((alias) => {
    const a = alias.toLowerCase()
    return value === a || value.includes(a) || a.includes(value)
  })
}

export const DATA_FILTER_ALIASES: Record<string, string[]> = {
  [LINKED.tender.id]: [LINKED.tender.number, LINKED.tender.title],
  'tnd-jpmc': ['TND-JPMC-2025-024', 'TND-JPMC-2025-018'],
  [LINKED.supplier.id]: [LINKED.supplier.name, 'sup-001'],
  'sup-002': ['Emirates Health Trading'],
  'sup-003': ['SinoCare Export Co.'],
  [LINKED.product.id]: [LINKED.product.sku, LINKED.product.name, 'prd-001'],
  'OI-K-12': ['Orthopedic Implant Kit'],
  'IV-22G': ['IV Cannula 22G'],
  [LINKED.purchaseOrder.id]: [LINKED.purchaseOrder.number, 'po-1'],
  'po-2': ['PO-2026-0002'],
}

export function isDataFilterActive(filter: DataFilterValue): boolean {
  return Boolean(
    filter.tenderId ||
      filter.supplierId ||
      filter.productId ||
      filter.purchaseOrderId ||
      filter.status,
  )
}

export function matchesDataFilter(
  filter: DataFilterValue,
  fields: {
    tender?: string | null
    supplier?: string | null
    product?: string | null
    purchaseOrder?: string | null
    status?: string | null
  },
): boolean {
  if (!matchesDataToken(fields.tender, filter.tenderId, DATA_FILTER_ALIASES)) return false
  if (!matchesDataToken(fields.supplier, filter.supplierId, DATA_FILTER_ALIASES)) return false
  if (!matchesDataToken(fields.product, filter.productId, DATA_FILTER_ALIASES)) return false
  if (!matchesDataToken(fields.purchaseOrder, filter.purchaseOrderId, DATA_FILTER_ALIASES)) {
    return false
  }
  if (filter.status) {
    const status = fields.status?.toLowerCase() ?? ''
    if (status !== filter.status.toLowerCase()) return false
  }
  return true
}

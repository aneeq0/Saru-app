/**
 * Canonical linked demo workflow used across procurement modules.
 * Tender → CDR → Award → PO → LC / Shipment → Stock → Delivery → Expenses
 */
export const LINKED = {
  tender: {
    id: 'tnd-001',
    number: 'TND-MNHS-2025-041',
    title: 'Supply of Nitrile Gloves & Consumables — DEMO',
    path: '/tenders/tnd-001',
  },
  cdr: {
    id: 'cdr-1',
    number: 'CDR-HBL-88421',
    path: '/cdr/cdr-1',
  },
  supplier: {
    id: 'sup-001',
    name: 'Karachi Medical Imports',
    path: '/suppliers/sup-001',
  },
  manufacturer: {
    id: 'mfr-001',
    name: 'Saru Pharma GmbH',
    path: '/manufacturers/mfr-001',
  },
  product: {
    id: 'prd-001',
    sku: 'SARU-GLV-NIT-M',
    name: 'Nitrile Examination Gloves (Medium)',
    path: '/products/prd-001',
  },
  purchaseOrder: {
    id: 'po-1',
    number: 'PO-2026-0001',
    path: '/purchase-orders/po-1',
  },
  letterOfCredit: {
    id: 'lc-1',
    number: 'LC-2026-003',
    path: '/letters-of-credit/lc-1',
  },
  shipment: {
    id: 'shp-1',
    number: 'SHP-2026-008',
    path: '/stock-transit/shp-1',
  },
  delivery: {
    id: 'del-001',
    number: 'DLV-2026-0001',
    path: '/deliveries/del-001',
  },
  expenses: [
    { id: 'exp-1', number: 'EXP-2026-0041', label: 'Tender fees', path: '/expenses/exp-1' },
    { id: 'exp-2', number: 'EXP-2026-0042', label: 'CDR charges', path: '/expenses/exp-2' },
    { id: 'exp-3', number: 'EXP-2026-0043', label: 'Transportation', path: '/expenses/exp-3' },
  ],
  stockInHand: {
    path: '/stock-in-hand',
    label: 'Stock in-hand',
  },
  reports: {
    path: '/reports',
    label: 'Reports',
  },
  documents: {
    path: '/documents',
    label: 'Documents',
  },
} as const

export type RelatedLink = {
  label: string
  value: string
  to: string
  hint?: string
}

export function tenderRelatedLinks(): RelatedLink[] {
  return [
    { label: 'CDR', value: LINKED.cdr.number, to: LINKED.cdr.path, hint: 'Bid security' },
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Supplier', value: LINKED.supplier.name, to: LINKED.supplier.path },
    { label: 'Expense', value: LINKED.expenses[0].number, to: LINKED.expenses[0].path },
    { label: 'Documents', value: 'Tender pack', to: LINKED.documents.path },
  ]
}

export function cdrRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Tender', value: LINKED.tender.number, to: LINKED.tender.path },
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Expense', value: LINKED.expenses[1].number, to: LINKED.expenses[1].path, hint: 'CDR charges' },
  ]
}

export function purchaseOrderRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Tender', value: LINKED.tender.number, to: LINKED.tender.path },
    { label: 'Supplier', value: LINKED.supplier.name, to: LINKED.supplier.path },
    { label: 'CDR', value: LINKED.cdr.number, to: LINKED.cdr.path },
    { label: 'Letter of credit', value: LINKED.letterOfCredit.number, to: LINKED.letterOfCredit.path },
    { label: 'Shipment', value: LINKED.shipment.number, to: LINKED.shipment.path },
    { label: 'Delivery', value: LINKED.delivery.number, to: LINKED.delivery.path },
    { label: 'Expense', value: LINKED.expenses[2].number, to: LINKED.expenses[2].path },
    { label: 'Stock in-hand', value: 'Warehouse stock', to: LINKED.stockInHand.path },
  ]
}

export function expenseRelatedLinks(expenseId?: string): RelatedLink[] {
  const base: RelatedLink[] = [
    { label: 'Tender', value: LINKED.tender.number, to: LINKED.tender.path },
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Supplier', value: LINKED.supplier.name, to: LINKED.supplier.path },
  ]
  if (expenseId === 'exp-2') {
    base.splice(1, 0, { label: 'CDR', value: LINKED.cdr.number, to: LINKED.cdr.path })
  }
  return base
}

export function lcRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Supplier', value: LINKED.supplier.name, to: LINKED.supplier.path },
    { label: 'Shipment', value: LINKED.shipment.number, to: LINKED.shipment.path },
    { label: 'Tender', value: LINKED.tender.number, to: LINKED.tender.path },
  ]
}

export function shipmentRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Letter of credit', value: LINKED.letterOfCredit.number, to: LINKED.letterOfCredit.path },
    { label: 'Supplier', value: LINKED.supplier.name, to: LINKED.supplier.path },
    { label: 'Product', value: LINKED.product.name, to: LINKED.product.path },
    { label: 'Stock in-hand', value: 'Receive into warehouse', to: LINKED.stockInHand.path },
    { label: 'Delivery', value: LINKED.delivery.number, to: LINKED.delivery.path },
  ]
}

export function deliveryRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Tender', value: LINKED.tender.number, to: LINKED.tender.path },
    { label: 'Shipment', value: LINKED.shipment.number, to: LINKED.shipment.path },
    { label: 'Stock in-hand', value: 'Warehouse allocation', to: LINKED.stockInHand.path },
    { label: 'Documents', value: 'Challan / GRN', to: LINKED.documents.path },
    { label: 'Expense', value: LINKED.expenses[2].number, to: LINKED.expenses[2].path },
  ]
}

export function supplierRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Shipment', value: LINKED.shipment.number, to: LINKED.shipment.path },
    { label: 'Letter of credit', value: LINKED.letterOfCredit.number, to: LINKED.letterOfCredit.path },
    { label: 'Product', value: LINKED.product.name, to: LINKED.product.path },
    { label: 'Tender', value: LINKED.tender.number, to: LINKED.tender.path },
  ]
}

export function productRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Manufacturer', value: LINKED.manufacturer.name, to: LINKED.manufacturer.path },
    { label: 'Supplier', value: LINKED.supplier.name, to: LINKED.supplier.path },
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
    { label: 'Stock in-hand', value: 'Current balances', to: LINKED.stockInHand.path },
    { label: 'Shipment', value: LINKED.shipment.number, to: LINKED.shipment.path },
    { label: 'Tender', value: LINKED.tender.number, to: LINKED.tender.path },
  ]
}

export function manufacturerRelatedLinks(): RelatedLink[] {
  return [
    { label: 'Product', value: LINKED.product.name, to: LINKED.product.path },
    { label: 'Supplier', value: LINKED.supplier.name, to: LINKED.supplier.path },
    { label: 'Purchase order', value: LINKED.purchaseOrder.number, to: LINKED.purchaseOrder.path },
  ]
}

/** Resolve a human reference string to a known route when possible. */
export function resolveReferencePath(reference: string): string | undefined {
  const raw = reference.trim()
  const ref = raw.toUpperCase()
  if (raw === LINKED.supplier.name || raw.toLowerCase().includes('karachi medical')) {
    return LINKED.supplier.path
  }
  if (raw === LINKED.manufacturer.name || raw.toLowerCase().includes('saru pharma')) {
    return LINKED.manufacturer.path
  }
  if (
    raw === LINKED.product.name ||
    ref === LINKED.product.sku.toUpperCase() ||
    raw.toLowerCase().includes('nitrile examination gloves')
  ) {
    return LINKED.product.path
  }
  if (ref === LINKED.tender.number.toUpperCase()) return LINKED.tender.path
  if (ref.startsWith('TND-')) return `/tenders?q=${encodeURIComponent(raw)}`
  if (ref === LINKED.cdr.number.toUpperCase()) return LINKED.cdr.path
  if (ref.startsWith('CDR-')) return `/cdr?q=${encodeURIComponent(raw)}`
  if (ref === LINKED.purchaseOrder.number.toUpperCase()) return LINKED.purchaseOrder.path
  if (/^PO-\d{4}-\d+/.test(ref)) return `/purchase-orders?q=${encodeURIComponent(raw)}`
  if (ref === LINKED.letterOfCredit.number.toUpperCase()) return LINKED.letterOfCredit.path
  if (ref.startsWith('LC-')) return `/letters-of-credit?q=${encodeURIComponent(raw)}`
  if (ref === LINKED.shipment.number.toUpperCase()) return LINKED.shipment.path
  if (ref.startsWith('SHP-')) return `/stock-transit?q=${encodeURIComponent(raw)}`
  if (ref === LINKED.delivery.number.toUpperCase()) return LINKED.delivery.path
  if (ref.startsWith('DLV-') || ref.startsWith('DEL-')) {
    return `/deliveries?q=${encodeURIComponent(raw)}`
  }
  if (ref.startsWith('EXP-')) {
    const hit = LINKED.expenses.find((e) => e.number.toUpperCase() === ref)
    return hit?.path
  }
  return undefined
}

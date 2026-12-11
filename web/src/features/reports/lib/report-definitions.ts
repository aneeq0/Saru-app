export type ReportCategory = 'Tender' | 'Procurement' | 'Inventory' | 'Financial'
export type ReportFormat = 'pdf' | 'excel'

export type ReportColumn = {
  key: string
  header: string
}

export type ReportDefinition = {
  id: string
  name: string
  description: string
  category: ReportCategory
  formats: ReportFormat[]
  columns: ReportColumn[]
  statusOptions?: Array<{ value: string; label: string }>
}

export const REPORT_DEFINITIONS: ReportDefinition[] = [
  {
    id: 'tender-participation',
    name: 'Tender participation report',
    description: 'Applied, under evaluation, awarded, and non-awarded tenders.',
    category: 'Tender',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'reference', header: 'Reference' },
      { key: 'title', header: 'Title' },
      { key: 'status', header: 'Status' },
      { key: 'department', header: 'Department' },
      { key: 'deadline', header: 'Deadline' },
      { key: 'estimatedValue', header: 'Estimated value' },
    ],
    statusOptions: [
      { value: 'identified', label: 'Identified' },
      { value: 'preparing', label: 'Preparing' },
      { value: 'submitted', label: 'Submitted' },
      { value: 'under_review', label: 'Under review' },
      { value: 'awarded', label: 'Awarded' },
      { value: 'rejected', label: 'Rejected' },
      { value: 'closed', label: 'Closed' },
    ],
  },
  {
    id: 'tender-financial',
    name: 'Tender financial report',
    description: 'Tender fees, CDR amounts, quoted and approved values.',
    category: 'Tender',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'reference', header: 'Tender' },
      { key: 'title', header: 'Title' },
      { key: 'estimatedValue', header: 'Estimated value' },
      { key: 'cdrAmount', header: 'CDR amount' },
      { key: 'quotedValue', header: 'Quoted value' },
      { key: 'status', header: 'Status' },
    ],
  },
  {
    id: 'purchase-orders',
    name: 'Purchase order report',
    description: 'PO status, supplier-wise and product-wise order values.',
    category: 'Procurement',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'number', header: 'PO number' },
      { key: 'supplier', header: 'Supplier' },
      { key: 'tender', header: 'Tender' },
      { key: 'status', header: 'Status' },
      { key: 'totalAmount', header: 'Total' },
      { key: 'expectedDelivery', header: 'Expected delivery' },
    ],
    statusOptions: [
      { value: 'draft', label: 'Draft' },
      { value: 'pending approval', label: 'Pending approval' },
      { value: 'issued', label: 'Issued' },
      { value: 'partially received', label: 'Partially received' },
      { value: 'completed', label: 'Completed' },
    ],
  },
  {
    id: 'supplier-performance',
    name: 'Supplier performance report',
    description: 'Delivery reliability, quality, and payment history.',
    category: 'Procurement',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'code', header: 'Code' },
      { key: 'name', header: 'Supplier' },
      { key: 'country', header: 'Country' },
      { key: 'onTimeRate', header: 'On-time %' },
      { key: 'discrepancyRate', header: 'Discrepancy %' },
      { key: 'status', header: 'Status' },
    ],
  },
  {
    id: 'delivery-performance',
    name: 'Delivery performance report',
    description: 'On-time, delayed, partial, and returned deliveries.',
    category: 'Procurement',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'deliveryNumber', header: 'Delivery' },
      { key: 'reference', header: 'Reference' },
      { key: 'destination', header: 'Destination' },
      { key: 'scheduledDate', header: 'Scheduled' },
      { key: 'status', header: 'Status' },
      { key: 'itemCount', header: 'Items' },
    ],
    statusOptions: [
      { value: 'scheduled', label: 'Scheduled' },
      { value: 'preparing', label: 'Preparing' },
      { value: 'dispatched', label: 'Dispatched' },
      { value: 'delivered', label: 'Delivered' },
      { value: 'acknowledged', label: 'Acknowledged' },
      { value: 'delayed', label: 'Delayed' },
      { value: 'returned', label: 'Returned' },
    ],
  },
  {
    id: 'stock-summary',
    name: 'Stock summary',
    description: 'Available, reserved, damaged, and out-of-stock balances.',
    category: 'Inventory',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'sku', header: 'SKU' },
      { key: 'productName', header: 'Product' },
      { key: 'warehouseName', header: 'Warehouse' },
      { key: 'available', header: 'Available' },
      { key: 'reserved', header: 'Reserved' },
      { key: 'damaged', header: 'Damaged' },
      { key: 'status', header: 'Status' },
    ],
    statusOptions: [
      { value: 'available', label: 'Available' },
      { value: 'low_stock', label: 'Low stock' },
      { value: 'out_of_stock', label: 'Out of stock' },
      { value: 'damaged', label: 'Damaged' },
    ],
  },
  {
    id: 'stock-transit',
    name: 'Stock in transit',
    description: 'Shipments, customs status, and expected arrivals.',
    category: 'Inventory',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'reference', header: 'Shipment' },
      { key: 'supplierName', header: 'Supplier' },
      { key: 'status', header: 'Status' },
      { key: 'shippingMethod', header: 'Method' },
      { key: 'expectedArrival', header: 'ETA' },
      { key: 'totalValue', header: 'Value' },
    ],
    statusOptions: [
      { value: 'ordered', label: 'Ordered' },
      { value: 'in_transit', label: 'In transit' },
      { value: 'arrived', label: 'Arrived' },
      { value: 'received', label: 'Received' },
    ],
  },
  {
    id: 'expenses',
    name: 'Expense summary',
    description: 'Category-wise, tender-wise, and purchase-order-wise expenses.',
    category: 'Financial',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'reference', header: 'Reference' },
      { key: 'category', header: 'Category' },
      { key: 'relatedTo', header: 'Related to' },
      { key: 'amount', header: 'Amount' },
      { key: 'status', header: 'Status' },
      { key: 'expenseDate', header: 'Date' },
    ],
  },
  {
    id: 'cdr-financial',
    name: 'CDR financial report',
    description: 'Active, submitted, refunded, and released Call Deposit Receipts.',
    category: 'Financial',
    formats: ['pdf', 'excel'],
    columns: [
      { key: 'reference', header: 'CDR reference' },
      { key: 'bank', header: 'Bank' },
      { key: 'tender', header: 'Tender' },
      { key: 'amount', header: 'Amount' },
      { key: 'status', header: 'Status' },
      { key: 'expiryDate', header: 'Expiry' },
    ],
    statusOptions: [
      { value: 'active', label: 'Active' },
      { value: 'submitted', label: 'Submitted' },
      { value: 'released', label: 'Released' },
      { value: 'expired', label: 'Expired' },
      { value: 'refunded', label: 'Refunded' },
    ],
  },
]

export function getReportDefinition(id: string): ReportDefinition | undefined {
  return REPORT_DEFINITIONS.find((r) => r.id === id)
}

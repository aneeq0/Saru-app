import { Filter } from 'lucide-react'
import {
  EMPTY_DATA_FILTER,
  type DataFilterValue,
} from '@/features/shared/data-filter'
import { cn } from '@/lib/utils'

export type DataFilterOption = { value: string; label: string }

interface DataFilterBarProps {
  value: DataFilterValue
  onChange: (next: DataFilterValue) => void
  className?: string
  showTender?: boolean
  showSupplier?: boolean
  showProduct?: boolean
  showPurchaseOrder?: boolean
  showStatus?: boolean
  tenderOptions?: DataFilterOption[]
  supplierOptions?: DataFilterOption[]
  productOptions?: DataFilterOption[]
  purchaseOrderOptions?: DataFilterOption[]
  statusOptions?: DataFilterOption[]
}

export function DataFilterBar({
  value,
  onChange,
  className,
  showTender,
  showSupplier,
  showProduct,
  showPurchaseOrder,
  showStatus = true,
  tenderOptions = [],
  supplierOptions = [],
  productOptions = [],
  purchaseOrderOptions = [],
  statusOptions = [],
}: DataFilterBarProps) {
  const fields = [
    showTender ? { key: 'tenderId' as const, label: 'Tender-wise', options: tenderOptions } : null,
    showSupplier
      ? { key: 'supplierId' as const, label: 'Supplier-wise', options: supplierOptions }
      : null,
    showProduct
      ? { key: 'productId' as const, label: 'Product-wise', options: productOptions }
      : null,
    showPurchaseOrder
      ? {
          key: 'purchaseOrderId' as const,
          label: 'Purchase-order-wise',
          options: purchaseOrderOptions,
        }
      : null,
    showStatus && statusOptions.length
      ? { key: 'status' as const, label: 'Status-wise', options: statusOptions }
      : null,
  ].filter(Boolean) as Array<{
    key: keyof DataFilterValue
    label: string
    options: DataFilterOption[]
  }>

  if (fields.length === 0) return null

  return (
    <div
      className={cn(
        'space-y-3 rounded-xl border border-border bg-card p-3 sm:p-4',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
          <Filter className="size-3.5 text-teal" aria-hidden />
          Data filters
        </span>
        <button
          type="button"
          className="ml-auto text-xs text-text-secondary hover:text-navy"
          onClick={() => onChange({ ...EMPTY_DATA_FILTER })}
        >
          Clear
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {fields.map((field) => (
          <div key={field.key} className="min-w-0 space-y-1">
            <label className="text-xs font-medium text-text-secondary">{field.label}</label>
            <select
              className="h-10 w-full rounded-md border border-border bg-surface px-2 text-sm font-medium text-text focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/40 sm:h-9"
              value={value[field.key] ?? ''}
              onChange={(e) =>
                onChange({
                  ...value,
                  [field.key]: e.target.value || undefined,
                })
              }
              aria-label={field.label}
            >
              <option value="">All</option>
              {field.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  )
}

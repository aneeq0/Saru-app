import { DateTimeFilterBar } from '@/components/shared/date-time-filter-bar'
import { DataFilterBar } from '@/components/shared/data-filter-bar'
import type { DateTimeFilterValue } from '@/features/shared/date-range'
import type { DashboardFilterState } from '../types'

interface DashboardFiltersProps {
  value: DashboardFilterState
  onChange: (next: DashboardFilterState) => void
  statusOptions?: Array<{ value: string; label: string }>
  showTender?: boolean
  showSupplier?: boolean
  showProduct?: boolean
  showPurchaseOrder?: boolean
  showTime?: boolean
  tenderOptions?: Array<{ value: string; label: string }>
  supplierOptions?: Array<{ value: string; label: string }>
  productOptions?: Array<{ value: string; label: string }>
  purchaseOrderOptions?: Array<{ value: string; label: string }>
}

export function DashboardFilters({
  value,
  onChange,
  statusOptions = [],
  showTender,
  showSupplier,
  showProduct,
  showPurchaseOrder,
  showTime = true,
  tenderOptions = [],
  supplierOptions = [],
  productOptions = [],
  purchaseOrderOptions = [],
}: DashboardFiltersProps) {
  const dateValue: DateTimeFilterValue = {
    period: value.period,
    dateFrom: value.dateFrom,
    dateTo: value.dateTo,
    timeFrom: value.timeFrom,
    timeTo: value.timeTo,
  }

  return (
    <div className="space-y-3">
      <DateTimeFilterBar
        value={dateValue}
        showTime={showTime}
        onChange={(next) =>
          onChange({
            ...value,
            period: next.period,
            dateFrom: next.dateFrom,
            dateTo: next.dateTo,
            timeFrom: next.timeFrom,
            timeTo: next.timeTo,
          })
        }
      />

      <DataFilterBar
        value={{
          tenderId: value.tenderId,
          supplierId: value.supplierId,
          productId: value.productId,
          purchaseOrderId: value.purchaseOrderId,
          status: value.status,
        }}
        onChange={(next) =>
          onChange({
            ...value,
            tenderId: next.tenderId,
            supplierId: next.supplierId,
            productId: next.productId,
            purchaseOrderId: next.purchaseOrderId,
            status: next.status,
          })
        }
        showTender={showTender}
        showSupplier={showSupplier}
        showProduct={showProduct}
        showPurchaseOrder={showPurchaseOrder}
        showStatus={statusOptions.length > 0}
        tenderOptions={tenderOptions}
        supplierOptions={supplierOptions}
        productOptions={productOptions}
        purchaseOrderOptions={purchaseOrderOptions}
        statusOptions={statusOptions}
      />
    </div>
  )
}

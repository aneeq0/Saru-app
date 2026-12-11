import { useMemo, useState } from 'react'
import {
  EMPTY_DATA_FILTER,
  matchesDataFilter,
  type DataFilterValue,
} from '@/features/shared/data-filter'

export function useDataFilter(initial: DataFilterValue = EMPTY_DATA_FILTER) {
  const [dataFilter, setDataFilter] = useState<DataFilterValue>(initial)

  function filterByData<T>(
    rows: T[],
    getFields: (row: T) => {
      tender?: string | null
      supplier?: string | null
      product?: string | null
      purchaseOrder?: string | null
      status?: string | null
    },
  ) {
    return rows.filter((row) => matchesDataFilter(dataFilter, getFields(row)))
  }

  return useMemo(
    () => ({
      dataFilter,
      setDataFilter,
      filterByData,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataFilter],
  )
}

import { useMemo, useState } from 'react'
import {
  EMPTY_DATE_TIME_FILTER,
  isWithinDateTimeFilter,
  type DateTimeFilterValue,
} from '@/features/shared/date-range'

export function useDateTimeFilter(initial: DateTimeFilterValue = EMPTY_DATE_TIME_FILTER) {
  const [dateFilter, setDateFilter] = useState<DateTimeFilterValue>(initial)

  function filterByDate<T>(
    rows: T[],
    getDate: (row: T) => string | Date | null | undefined | Array<string | Date | null | undefined>,
  ) {
    return rows.filter((row) => {
      const value = getDate(row)
      if (Array.isArray(value)) {
        return value.some((v) => isWithinDateTimeFilter(v, dateFilter))
      }
      return isWithinDateTimeFilter(value, dateFilter)
    })
  }

  return useMemo(
    () => ({
      dateFilter,
      setDateFilter,
      filterByDate,
    }),
    // filterByDate closes over dateFilter; recreate when it changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dateFilter],
  )
}

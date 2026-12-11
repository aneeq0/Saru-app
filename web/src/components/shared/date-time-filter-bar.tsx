import { CalendarClock } from 'lucide-react'
import {
  EMPTY_DATE_TIME_FILTER,
  type DatePeriodPreset,
  type DateTimeFilterValue,
} from '@/features/shared/date-range'
import { cn } from '@/lib/utils'

const PERIODS: Array<{ value: DatePeriodPreset; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'date', label: 'Today' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
  { value: 'custom', label: 'Custom' },
]

interface DateTimeFilterBarProps {
  value: DateTimeFilterValue
  onChange: (next: DateTimeFilterValue) => void
  className?: string
  /** Hide time inputs when only calendar dates matter. */
  showTime?: boolean
  compact?: boolean
}

export function DateTimeFilterBar({
  value,
  onChange,
  className,
  showTime = true,
  compact = false,
}: DateTimeFilterBarProps) {
  const showCustomDates = value.period === 'custom'

  return (
    <div
      className={cn(
        'space-y-3 rounded-xl border border-border bg-card p-3 sm:p-4',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
          <CalendarClock className="size-3.5 text-teal" aria-hidden />
          Date{showTime ? ' & time' : ''}
        </span>
        <div className="flex flex-wrap gap-1">
          {PERIODS.map((period) => (
            <button
              key={period.value}
              type="button"
              onClick={() =>
                onChange({
                  ...value,
                  period: period.value,
                  ...(period.value !== 'custom'
                    ? { dateFrom: undefined, dateTo: undefined }
                    : null),
                })
              }
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold sm:text-sm',
                value.period === period.value
                  ? 'bg-teal text-white shadow-sm'
                  : 'border border-border bg-surface text-text-secondary hover:border-teal/40 hover:bg-teal-soft hover:text-teal-hover',
              )}
            >
              {period.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="ml-auto text-xs text-text-secondary hover:text-navy"
          onClick={() => onChange({ ...EMPTY_DATE_TIME_FILTER })}
        >
          Clear
        </button>
      </div>

      <div
        className={cn(
          'grid gap-3',
          compact ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2 lg:grid-cols-4',
        )}
      >
        {showCustomDates ? (
          <>
            <Field
              label="From date"
              type="date"
              value={value.dateFrom ?? ''}
              onChange={(dateFrom) => onChange({ ...value, period: 'custom', dateFrom })}
            />
            <Field
              label="To date"
              type="date"
              value={value.dateTo ?? ''}
              onChange={(dateTo) => onChange({ ...value, period: 'custom', dateTo })}
            />
          </>
        ) : null}

        {showTime ? (
          <>
            <Field
              label="From time"
              type="time"
              value={value.timeFrom ?? ''}
              onChange={(timeFrom) => onChange({ ...value, timeFrom: timeFrom || undefined })}
            />
            <Field
              label="To time"
              type="time"
              value={value.timeTo ?? ''}
              onChange={(timeTo) => onChange({ ...value, timeTo: timeTo || undefined })}
            />
          </>
        ) : null}
      </div>
    </div>
  )
}

function Field({
  label,
  type,
  value,
  onChange,
}: {
  label: string
  type: 'date' | 'time'
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="min-w-0 space-y-1">
      <label className="text-xs font-medium text-text-secondary">{label}</label>
                  <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-md border border-border bg-surface px-2 text-sm font-medium text-text focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/40 sm:h-9"
      />
    </div>
  )
}

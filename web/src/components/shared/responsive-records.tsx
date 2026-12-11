import type { ReactNode } from 'react'
import { ScrollTable } from '@/components/shared/scroll-table'
import { cn } from '@/lib/utils'

export type ResponsiveColumn<T> = {
  header: string
  cell: (item: T) => ReactNode
  className?: string
  /** When true, omitted from mobile field list (still shown as primary if first). */
  primary?: boolean
}

export function ResponsiveRecords<T>({
  items,
  getKey,
  columns,
  emptyMessage = 'No records found.',
  minWidthClass = 'min-w-[36rem]',
}: {
  items: T[]
  getKey: (item: T) => string
  columns: ResponsiveColumn<T>[]
  emptyMessage?: string
  minWidthClass?: string
}) {
  if (items.length === 0) {
    return <p className="px-4 py-8 text-center text-sm text-text-secondary">{emptyMessage}</p>
  }

  const [primary, ...rest] = columns

  return (
    <>
      <div className="divide-y divide-border md:hidden">
        {items.map((item) => (
          <article key={getKey(item)} className="space-y-2.5 p-4">
            <div className="min-w-0 text-sm font-semibold text-navy">
              {primary ? primary.cell(item) : null}
            </div>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {rest.map((col) => (
                <div key={col.header} className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-text-secondary">
                    {col.header}
                  </dt>
                  <dd className="mt-0.5 text-sm text-text">{col.cell(item)}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>

      <div className="hidden md:block">
        <ScrollTable minWidthClass={minWidthClass}>
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/40 text-left text-text-secondary">
              <tr>
                {columns.map((col) => (
                  <th key={col.header} className={cn('px-4 py-3 font-medium', col.className)}>
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={getKey(item)} className="border-b last:border-0">
                  {columns.map((col) => (
                    <td key={col.header} className={cn('px-4 py-3', col.className)}>
                      {col.cell(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollTable>
      </div>
    </>
  )
}

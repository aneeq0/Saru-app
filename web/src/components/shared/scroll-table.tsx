import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Horizontal scroll wrapper for wide tables; bleeds to edge on small screens. */
export function ScrollTable({
  children,
  className,
  minWidthClass = 'min-w-[36rem]',
}: {
  children: ReactNode
  className?: string
  minWidthClass?: string
}) {
  return (
    <div className={cn('table-scroll w-full -mx-4 sm:mx-0', className)}>
      <div className={cn('w-full', minWidthClass)}>
        <div className="w-full px-4 sm:px-0">{children}</div>
      </div>
    </div>
  )
}

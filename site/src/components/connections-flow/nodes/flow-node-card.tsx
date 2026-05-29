import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

export function FlowNodeCard({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'w-[220px] rounded-xl border border-border bg-card/95 px-3 py-2.5 shadow-sm backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  )
}

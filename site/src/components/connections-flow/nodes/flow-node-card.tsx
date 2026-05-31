import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

export function FlowNodeCard({
  children,
  className,
  onClick,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <div
      className={cn(
        'flex min-h-[68px] w-[232px] items-center rounded-xl border border-border bg-card/95 px-3 py-3 shadow-sm backdrop-blur-sm',
        className,
      )}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  )
}

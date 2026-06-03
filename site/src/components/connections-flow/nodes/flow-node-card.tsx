import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

/** StatRelay atom badge: dark tile in light mode, inverted on white flow cards in dark mode. */
export const statRelayIconClassName =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground dark:bg-neutral-900 dark:text-white'

/** “Add connection” control on white flow cards in dark mode. */
export const flowAddConnectionControlClassName =
  'rounded-full border-border bg-background text-muted-foreground shadow-sm dark:border-neutral-200/90 dark:bg-white dark:text-neutral-700 dark:hover:bg-neutral-100 dark:hover:text-neutral-900'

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
        'flex min-h-[68px] w-[232px] items-center rounded-xl border border-border bg-card px-3 py-3 text-card-foreground shadow-sm',
        'dark:border-neutral-200/90 dark:bg-white dark:text-neutral-900 dark:shadow-md dark:[&_.text-foreground]:text-neutral-900 dark:[&_.text-muted-foreground]:text-neutral-500',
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

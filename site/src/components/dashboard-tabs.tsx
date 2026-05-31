'use client'

import { cn } from '@/lib/utils'

type DashboardTabsProps<T extends string> = {
  tabs: readonly T[]
  value: T
  onChange: (tab: T) => void
  formatLabel?: (tab: T) => string
}

export function DashboardTabs<T extends string>({
  tabs,
  value,
  onChange,
  formatLabel = (tab) => tab.replaceAll('-', ' '),
}: DashboardTabsProps<T>) {
  return (
    <div className="mb-6 flex w-full flex-wrap gap-6">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          onClick={() => onChange(tab)}
          className={cn(
            'border-0 bg-transparent p-0 text-sm capitalize shadow-none transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/30',
            value === tab
              ? 'font-medium text-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {formatLabel(tab)}
        </button>
      ))}
    </div>
  )
}

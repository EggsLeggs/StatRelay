import { dashboardContentClassName, dashboardScrollClassName } from '@/lib/dashboard-layout'
import { cn } from '@/lib/utils'

export default function DashboardLoading() {
  return (
    <div className={dashboardScrollClassName}>
      <div className={cn(dashboardContentClassName, 'flex min-h-full w-full flex-col')}>
      <header className="mb-6 flex items-start justify-between gap-4">
        <div className="h-8 w-24 animate-pulse rounded-md bg-muted/40" aria-hidden />
        <div className="h-9 w-20 animate-pulse rounded-lg bg-muted/40" aria-hidden />
      </header>
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="aspect-[16/9] animate-pulse rounded-lg border border-border bg-muted/40"
            aria-hidden
          />
        ))}
      </div>
      </div>
    </div>
  )
}

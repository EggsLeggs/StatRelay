import { cn } from '@/lib/utils'
import { dashboardContentClassName, dashboardScrollClassName } from '@/lib/dashboard-layout'

type DashboardPageProps = {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function DashboardPage({ title, action, children, className }: DashboardPageProps) {
  return (
    <div className={dashboardScrollClassName}>
      <div className={cn(dashboardContentClassName, 'flex min-h-full w-full flex-col', className)}>
        <header className="mb-6 flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {action ? <div className="flex shrink-0 gap-2">{action}</div> : null}
        </header>
        {children}
      </div>
    </div>
  )
}

type DashboardEmptyStateProps = {
  message: string
  action?: React.ReactNode
}

export function DashboardEmptyState({ message, action }: DashboardEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
      <p className="mb-4 text-sm text-muted-foreground">{message}</p>
      {action}
    </div>
  )
}

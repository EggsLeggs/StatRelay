import { DashboardPage } from '@/components/dashboard-page'

export default function IntegrationRequestLoading() {
  return (
    <DashboardPage title="Integration requests">
      <div className="mb-4 h-9 animate-pulse rounded-md bg-muted/40" aria-hidden />
      <div className="space-y-2 rounded-lg border border-border p-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-muted/40" aria-hidden />
        ))}
      </div>
    </DashboardPage>
  )
}

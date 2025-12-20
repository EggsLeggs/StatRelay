import { LogTable } from '@/components/log-table'
import { PageLayout } from '@/components/page-layout'

export default function ShipmentDashboard() {
  return (
    <PageLayout header={<PageHeader />}>
      <LogTable />
    </PageLayout>
  )
}

const PageHeader = () => {
  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-medium">Logs</h1>
        <p className="text-sm text-muted-foreground">
          View history of all stat relay operations
        </p>
      </div>
    </div>
  )
}

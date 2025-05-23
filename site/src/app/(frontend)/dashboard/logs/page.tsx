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
    <div className="flex items-center gap-4 w-full">
      <div className="flex flex-1 items-center gap-4">
        <h1 className="text-4xl font-medium">Logs</h1>
      </div>
    </div>
  )
}

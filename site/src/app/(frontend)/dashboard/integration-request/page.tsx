import { PageLayout } from '@/components/page-layout'
import { IntegrationRequestTable } from '@/components/integration-request-table'
import { IntegrationRequestSheet } from '@/components/integration-request-sheet'

export default function IntegrationRequestDashboard() {
  return (
    <PageLayout
      header={
        <div className="flex items-center justify-between w-full">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-medium">Integration Requests</h1>
            <p className="text-sm text-muted-foreground">
              Request new bot listing platforms to be added to StatRelay
            </p>
          </div>
          <IntegrationRequestSheet />
        </div>
      }
    >
      <IntegrationRequestTable />
    </PageLayout>
  )
}

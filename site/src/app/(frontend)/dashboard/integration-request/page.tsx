import { IntegrationRequestTable } from '@/app/(frontend)/_components/integration-request-table'
import { IntegrationRequestSheet } from '@/app/(frontend)/_components/integration-request-sheet'

export default function IntegrationRequestDashboard() {
  return (
    <div className="flex flex-col">
      <header className="flex h-14 lg:h-[60px] items-center gap-4 border-b bg-gray-100/40 px-6">
        <div className="flex flex-1 items-center gap-4">
          <h1 className="text-xl font-semibold">Integration Requests</h1>
        </div>
        <IntegrationRequestSheet />
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
        <IntegrationRequestTable />
      </main>
    </div>
  )
}

import { BotGrid } from '@/components/bot-grid'
import { NewBotSheet } from '@/components/new-bot-sheet'
import { PageLayout } from '@/components/page-layout'

export default function ShipmentDashboard() {
  return (
    <PageLayout header={<PageHeader />}>
      <BotGrid />
    </PageLayout>
  )
}

const PageHeader = () => {
  return (
    <div className="flex items-end gap-4 w-full">
      <div className="flex flex-col flex-1 gap-2">
        <h1 className="text-4xl font-medium">Configure</h1>
        <p className="text-lg">4 active relays | 2 inactive relays | See all relay statuses</p>
      </div>
      <NewBotSheet />
    </div>
  )
}

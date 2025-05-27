import { BotGrid } from '@/components/bot-grid'
import { DashboardHeader } from '@/components/dashboard-header'
import { PageLayout } from '@/components/page-layout'
import { payloadClient } from '@/lib/payload'

export default async function BotDashboard() {
  const { docs: bots } = await payloadClient.find({
    collection: 'bots',
    limit: 1000,
    pagination: false,
  })

  return (
    <PageLayout header={<DashboardHeader bots={bots} />}>
      <BotGrid />
    </PageLayout>
  )
}

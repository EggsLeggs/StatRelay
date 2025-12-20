import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BotConnections } from '@/components/bot-connections'
import { TestStatsCard } from '@/components/test-stats-card'

interface BotDashboardPageProps {
  params: Promise<{ id: string }>
}

export default async function BotDashboardPage({ params }: BotDashboardPageProps) {
  const { id } = await params

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Connections</CardTitle>
        </CardHeader>
        <CardContent>
          <BotConnections botId={id} />
        </CardContent>
      </Card>

      <TestStatsCard botId={id} />

      <div>
        <p>Get Configuration Details</p>
      </div>
    </div>
  )
}

import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TestStatsCard } from '@/components/test-stats-card'
import { getPayloadUser, payloadClient } from '@/lib/payload'
import { AddConnectionSheet } from '@/components/add-connection-sheet'
import { BotConnectionsList } from '@/components/bot-connections-list'
import { BotConfiguration } from '@/components/bot-configuration'
import type { SupportedConnection } from '@/payload/payload-types'

interface BotDashboardPageProps {
  params: Promise<{ id: string }>
}

export default async function BotDashboardPage({ params }: BotDashboardPageProps) {
  const { id } = await params
  const payload = payloadClient
  const user = await getPayloadUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch the bot with depth: 2 to populate supportedConnection relationships
  // Access control is enforced by Payload - if user doesn't own the bot, this will throw
  let bot
  let fetchError = false
  try {
    bot = await payload.findByID({
      collection: 'bots',
      id,
      depth: 2,
      overrideAccess: false,
      user,
    })
  } catch {
    fetchError = true
  }

  // Redirect outside try/catch since Next.js redirect throws a special error
  if (fetchError || !bot) {
    redirect('/dashboard')
  }

  // Fetch all supported connections
  const { docs: supportedConnections } = await payload.find({
    collection: 'supportedConnections',
    limit: 1000,
    pagination: false,
  })

  // Get IDs of already connected sites
  const existingConnectionIds = (bot.connections ?? []).map((conn) => {
    return typeof conn.supportedConnection === 'string'
      ? conn.supportedConnection
      : conn.supportedConnection.id
  })

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Connections</CardTitle>
            <CardDescription>
              Manage your bot&apos;s connections to listing sites.
            </CardDescription>
          </div>
          <AddConnectionSheet
            botId={id}
            supportedConnections={supportedConnections as SupportedConnection[]}
            existingConnectionIds={existingConnectionIds}
          />
        </CardHeader>
        <CardContent>
          <BotConnectionsList
            connections={bot.connections ?? []}
            botId={id}
            isEditable={true}
          />
        </CardContent>
      </Card>

      <TestStatsCard botId={id} />

      <BotConfiguration bot={bot} />
    </div>
  )
}

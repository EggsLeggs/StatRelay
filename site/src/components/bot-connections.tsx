import { getPayloadUser, payloadClient } from '@/lib/payload'
import { BotConnectionsList } from './bot-connections-list'

interface BotConnectionsProps {
  botId: string
}

export async function BotConnections({ botId }: BotConnectionsProps) {
  const payload = payloadClient
  const user = await getPayloadUser()

  const bot = await payload.findByID({
    collection: 'bots',
    id: botId,
    overrideAccess: false,
    user,
    depth: 2,
  })

  return (
    <BotConnectionsList
      connections={bot.connections ?? []}
      addConnectionHref={`/dashboard/bot/${botId}/connections/new`}
    />
  )
}


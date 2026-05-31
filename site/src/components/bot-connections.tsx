import { getPayloadUser, payloadClient } from '@/lib/payload'
import { BotConnectionsList } from './bot-connections-list'

interface BotConnectionsProps {
  botId: string
}

export async function BotConnections({ botId }: BotConnectionsProps) {
  const payload = payloadClient
  const user = await getPayloadUser()

  const connections = await payload.find({
    collection: 'botConnections',
    where: {
      bot: { equals: botId },
    },
    depth: 2,
    limit: 100,
    pagination: false,
    overrideAccess: false,
    user,
  })

  return (
    <BotConnectionsList
      connections={connections.docs}
      botId={botId}
      isEditable={true}
    />
  )
}

import { headers as getHeaders } from 'next/headers'

import { withPayloadRetry } from '@/lib/payload'
import { BotConnectionsList } from './bot-connections-list'

interface BotConnectionsProps {
  botId: string
}

export async function BotConnections({ botId }: BotConnectionsProps) {
  return withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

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
  })
}

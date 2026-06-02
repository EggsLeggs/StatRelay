import { headers as getHeaders } from 'next/headers'

import { BotIntegrationsView } from '@/components/bot-integrations-view'
import { normalizeFlowLayout } from '@/lib/connections-flow-layout'
import { withPayloadRetry } from '@/lib/payload'

const integrationSelect = {
  displayName: true,
  branding: true,
  apiConfiguration: {
    postStats: {
      bodyOptions: true,
    },
  },
} as const

export default async function BotIntegrationsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    const [integrations, botConnections, bot] = await Promise.all([
      payload.find({
        collection: 'supportedConnections',
        draft: false,
        depth: 1,
        limit: 1000,
        pagination: false,
        select: integrationSelect,
      }),
      payload.find({
        collection: 'botConnections',
        where: {
          bot: { equals: id },
        },
        depth: 2,
        limit: 1000,
        pagination: false,
        user: user ?? undefined,
        overrideAccess: false,
        select: {
          enabled: true,
          relaying: true,
          lastRelayAt: true,
          apiToken: true,
          integration: true,
        },
      }),
      payload.findByID({
        collection: 'bots',
        id,
        depth: 0,
        overrideAccess: false,
        user: user ?? undefined,
        select: {
          connectionsFlowLayout: true,
        },
      }),
    ])

    const savedLayout = normalizeFlowLayout(bot.connectionsFlowLayout)

    return (
      <BotIntegrationsView
        catalog={integrations.docs}
        botConnections={botConnections.docs}
        savedLayout={savedLayout}
      />
    )
  })
}

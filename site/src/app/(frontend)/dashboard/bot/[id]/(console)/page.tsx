import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

import { BotIntegrationsView } from '@/components/bot-integrations-view'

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
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  const [integrations, botConnections] = await Promise.all([
    payload.find({
      collection: 'supportedConnections',
      draft: false,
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
  ])

  return (
    <BotIntegrationsView
      catalog={integrations.docs}
      botConnections={botConnections.docs}
    />
  )
}

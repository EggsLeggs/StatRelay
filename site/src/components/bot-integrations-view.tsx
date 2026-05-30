'use client'

import { BotConnectionsFlow } from '@/components/bot-connections-flow'
import type { FlowLayoutPosition } from '@/lib/connections-flow-layout'
import type { BotConnection, SupportedConnection } from '@/payload/payload-types'

export type CatalogIntegration = {
  id: SupportedConnection['id']
  displayName: SupportedConnection['displayName']
  branding: SupportedConnection['branding']
  apiConfiguration?: SupportedConnection['apiConfiguration']
}

export type BotConnectionForFlow = Pick<
  BotConnection,
  'id' | 'enabled' | 'relaying' | 'lastRelayAt' | 'apiToken' | 'integration'
>

type Props = {
  catalog: CatalogIntegration[]
  botConnections: BotConnectionForFlow[]
  savedLayout: FlowLayoutPosition[] | null
}

export function BotIntegrationsView({ catalog, botConnections, savedLayout }: Props) {
  return (
    <BotConnectionsFlow
      catalog={catalog}
      botConnections={botConnections}
      savedLayout={savedLayout}
    />
  )
}

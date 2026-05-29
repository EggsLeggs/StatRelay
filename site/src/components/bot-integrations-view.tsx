'use client'

import { BotConnectionsFlow } from '@/components/bot-connections-flow'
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
}

export function BotIntegrationsView({ catalog, botConnections }: Props) {
  return (
    <BotConnectionsFlow catalog={catalog} botConnections={botConnections} />
  )
}

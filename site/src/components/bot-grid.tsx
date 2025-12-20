import payloadConfig from '@payload-config'
import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers'
import { Robot } from '@phosphor-icons/react/dist/ssr/Robot'
import { EmptyState } from './empty-state'
import { BotGridClient } from './bot-grid-client'

export async function BotGrid() {
  const payload = await getPayload({ config: payloadConfig })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  const { docs: bots } = await payload.find({
    collection: 'bots',
    draft: false,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    user,
    depth: 2, // Fetch nested connection data including supportedConnection and its logo
  })

  if (bots.length === 0) {
    return (
      <EmptyState
        icon={Robot}
        title="No bots yet"
        description="Get started by adding your first Discord bot to track its stats."
      />
    )
  }

  return <BotGridClient bots={bots} />
}

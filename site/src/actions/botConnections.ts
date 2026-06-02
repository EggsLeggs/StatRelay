'use server'

import { getPayload } from 'payload'
import config from '@payload-config'

import { withAuthenticatedPayload } from '@/lib/payload-auth'
import { mapBotConnectionError } from '@/lib/bot-connection-errors'

type ActionResult = { error: string | null }

async function assertBotOwnership(
  payload: Awaited<ReturnType<typeof getPayload>>,
  botId: string,
  user: { id: string },
) {
  const bots = await payload.find({
    collection: 'bots',
    where: {
      and: [{ id: { equals: botId } }, { owner: { equals: user.id } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: false,
    user,
  })

  if (bots.totalDocs === 0) {
    throw new Error('Bot not found or access denied')
  }
}

async function getBotIdForConnection(
  payload: Awaited<ReturnType<typeof getPayload>>,
  connectionId: string,
): Promise<string> {
  const existing = await payload.findByID({
    collection: 'botConnections',
    id: connectionId,
    depth: 0,
    overrideAccess: true,
  })

  const botId = typeof existing.bot === 'string' ? existing.bot : existing.bot?.id
  if (!botId) {
    throw new Error('Connection not found')
  }

  return botId
}

export async function createBotConnection(
  botId: string,
  integrationId: string,
): Promise<ActionResult & { id?: string }> {
  try {
    return await withAuthenticatedPayload(async ({ payload, user }) => {
      await assertBotOwnership(payload, botId, user)

      const doc = await payload.create({
        collection: 'botConnections',
        data: {
          bot: botId,
          integration: integrationId,
          enabled: true,
          relaying: false,
        },
        user,
        overrideAccess: false,
      })

      return { error: null, id: doc.id }
    })
  } catch (err) {
    return {
      error: mapBotConnectionError(err) ?? (err instanceof Error ? err.message : 'Failed to create connection'),
    }
  }
}

export async function updateBotConnection(
  id: string,
  data: { enabled?: boolean; relaying?: boolean; apiToken?: string | null },
): Promise<ActionResult> {
  try {
    await withAuthenticatedPayload(async ({ payload, user }) => {
      const botId = await getBotIdForConnection(payload, id)
      await assertBotOwnership(payload, botId, user)

      await payload.update({
        collection: 'botConnections',
        id,
        data,
        user,
        overrideAccess: false,
      })
    })

    return { error: null }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to update connection',
    }
  }
}

export async function deleteBotConnection(id: string): Promise<ActionResult> {
  try {
    await withAuthenticatedPayload(async ({ payload, user }) => {
      const botId = await getBotIdForConnection(payload, id)
      await assertBotOwnership(payload, botId, user)

      await payload.delete({
        collection: 'botConnections',
        id,
        user,
        overrideAccess: false,
      })
    })

    return { error: null }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to delete connection',
    }
  }
}

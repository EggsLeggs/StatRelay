'use server'

import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

type ActionResult = { error: string | null }

async function getAuthenticatedPayload() {
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  if (!user) {
    throw new Error('Unauthorized')
  }
  return { payload, user }
}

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

export async function createBotConnection(
  botId: string,
  integrationId: string,
): Promise<ActionResult & { id?: string }> {
  try {
    const { payload, user } = await getAuthenticatedPayload()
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
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to create connection',
    }
  }
}

export async function updateBotConnection(
  id: string,
  data: { enabled?: boolean; relaying?: boolean; apiToken?: string | null },
): Promise<ActionResult> {
  try {
    const { payload, user } = await getAuthenticatedPayload()

    await payload.update({
      collection: 'botConnections',
      id,
      data,
      user,
      overrideAccess: false,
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
    const { payload, user } = await getAuthenticatedPayload()

    await payload.delete({
      collection: 'botConnections',
      id,
      user,
      overrideAccess: false,
    })

    return { error: null }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to delete connection',
    }
  }
}

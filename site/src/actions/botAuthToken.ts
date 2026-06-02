'use server'

import { getPayload } from 'payload'
import config from '@payload-config'

import { generateBotAuthToken, hashBotAuthToken } from '@/lib/bot-auth-token'
import { withAuthenticatedPayload } from '@/lib/payload-auth'

type ActionResult = { error: string | null; token?: string }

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

export async function generateBotAuthTokenAction(botId: string): Promise<ActionResult> {
  try {
    return await withAuthenticatedPayload(async ({ payload, user }) => {
      await assertBotOwnership(payload, botId, user)

      const existing = await payload.findByID({
        collection: 'bots',
        id: botId,
        select: { authTokenHash: true },
        overrideAccess: true,
      })

      if (existing.authTokenHash) {
        return { error: 'This bot already has an auth token. Roll it instead.' }
      }

      const token = generateBotAuthToken()

      await payload.update({
        collection: 'bots',
        id: botId,
        data: { authTokenHash: hashBotAuthToken(token) },
        user,
        overrideAccess: false,
      })

      return { error: null, token }
    })
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to generate auth token',
    }
  }
}

export async function rollBotAuthTokenAction(botId: string): Promise<ActionResult> {
  try {
    return await withAuthenticatedPayload(async ({ payload, user }) => {
      await assertBotOwnership(payload, botId, user)

      const token = generateBotAuthToken()

      await payload.update({
        collection: 'bots',
        id: botId,
        data: { authTokenHash: hashBotAuthToken(token) },
        user,
        overrideAccess: false,
      })

      return { error: null, token }
    })
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to roll auth token',
    }
  }
}

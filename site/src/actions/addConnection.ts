'use server'

import { getPayload } from 'payload'
import config from '@payload-config'

import {
  acquireUserBotMutationLock,
  releaseUserBotMutationLock,
} from '@/lib/bot-mutation-lock'
import { mapBotConnectionError } from '@/lib/bot-connection-errors'
import { getPayloadUser } from '@/lib/payload'

export const addConnection = async (
  _state: { error: string | null; message: string | null },
  formData: FormData,
): Promise<{
  error: string | null
  message: string | null
}> => {
  const user = await getPayloadUser()
  if (!user) {
    return {
      error: 'You must be logged in to add a connection',
      message: null,
    }
  }

  const botId = formData.get('botId')
  const supportedConnectionId = formData.get('supportedConnectionId')
  const connectionAuthToken = formData.get('connectionAuthToken')

  if (!botId || typeof botId !== 'string') {
    return {
      error: 'Bot ID is required',
      message: null,
    }
  }

  if (!supportedConnectionId || typeof supportedConnectionId !== 'string') {
    return {
      error: 'Please select a connection',
      message: null,
    }
  }

  if (!connectionAuthToken || typeof connectionAuthToken !== 'string' || connectionAuthToken.trim() === '') {
    return {
      error: 'Auth token is required',
      message: null,
    }
  }

  const payload = await getPayload({ config })

  try {
    await acquireUserBotMutationLock(payload, user.id)

    try {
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
        return {
          error: 'Bot not found or you do not have permission to access it',
          message: null,
        }
      }

      const existing = await payload.find({
        collection: 'botConnections',
        where: {
          and: [
            { bot: { equals: botId } },
            { integration: { equals: supportedConnectionId } },
          ],
        },
        limit: 1,
        depth: 0,
        overrideAccess: false,
        user,
      })

      if (existing.totalDocs > 0) {
        return {
          error: 'This connection already exists for this bot',
          message: null,
        }
      }

      await payload.create({
        collection: 'botConnections',
        data: {
          bot: botId,
          integration: supportedConnectionId,
          apiToken: connectionAuthToken.trim(),
          enabled: true,
          relaying: false,
        },
        overrideAccess: false,
        user,
      })

      return {
        error: null,
        message: 'Connection added successfully',
      }
    } finally {
      await releaseUserBotMutationLock(payload, user.id)
    }
  } catch (error) {
    return {
      error: mapBotConnectionError(error) ?? 'Failed to add connection. Please try again.',
      message: null,
    }
  }
}

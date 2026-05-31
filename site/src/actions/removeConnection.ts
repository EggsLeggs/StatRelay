'use server'

import { getPayload } from 'payload'
import config from '@payload-config'

import {
  acquireUserBotMutationLock,
  releaseUserBotMutationLock,
} from '@/lib/bot-mutation-lock'
import { getPayloadUser } from '@/lib/payload'

export const removeConnection = async (
  _state: { error: string | null; message: string | null },
  formData: FormData,
): Promise<{
  error: string | null
  message: string | null
}> => {
  const user = await getPayloadUser()
  if (!user) {
    return {
      error: 'You must be logged in to remove a connection',
      message: null,
    }
  }

  const botId = formData.get('botId')
  const supportedConnectionId = formData.get('supportedConnectionId')

  if (!botId || typeof botId !== 'string') {
    return {
      error: 'Bot ID is required',
      message: null,
    }
  }

  if (!supportedConnectionId || typeof supportedConnectionId !== 'string') {
    return {
      error: 'Connection ID is required',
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

      const connection = existing.docs[0]
      if (!connection) {
        return {
          error: 'Connection not found',
          message: null,
        }
      }

      await payload.delete({
        collection: 'botConnections',
        id: connection.id,
        overrideAccess: false,
        user,
      })

      return {
        error: null,
        message: 'Connection removed successfully',
      }
    } finally {
      await releaseUserBotMutationLock(payload, user.id)
    }
  } catch (error) {
    console.error('Error removing connection:', error)
    return {
      error: 'Failed to remove connection. Please try again.',
      message: null,
    }
  }
}

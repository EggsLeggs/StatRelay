'use server'

import { APIError } from 'payload'

import {
  acquireUserBotMutationLock,
  releaseUserBotMutationLock,
} from '@/lib/bot-mutation-lock'
import { getPayloadUser, payloadClient } from '@/lib/payload'
import type { Bot, SupportedConnection } from '@/payload/payload-types'

type ConnectionEntry = NonNullable<Bot['connections']>[number]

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

  try {
    await acquireUserBotMutationLock(payloadClient, user.id)

    try {
      const bot = await payloadClient.findByID({
        collection: 'bots',
        id: botId,
        overrideAccess: false,
        user,
      })

      if (!bot) {
        return {
          error: 'Bot not found or you do not have permission to access it',
          message: null,
        }
      }

      const existingConnections = bot.connections ?? []
      const isDuplicate = existingConnections.some((conn: ConnectionEntry) => {
        const connId = typeof conn.supportedConnection === 'string'
          ? conn.supportedConnection
          : (conn.supportedConnection as SupportedConnection).id
        return connId === supportedConnectionId
      })

      if (isDuplicate) {
        return {
          error: 'This connection already exists for this bot',
          message: null,
        }
      }

      const updatedConnections = [
        ...existingConnections,
        {
          supportedConnection: supportedConnectionId,
          connectionAuthToken: connectionAuthToken.trim(),
        },
      ]

      await payloadClient.update({
        collection: 'bots',
        id: botId,
        data: {
          connections: updatedConnections,
        },
        overrideAccess: false,
        user,
      })

      return {
        error: null,
        message: 'Connection added successfully',
      }
    } finally {
      await releaseUserBotMutationLock(payloadClient, user.id)
    }
  } catch (error) {
    if (error instanceof APIError && error.status === 409) {
      return {
        error: error.message,
        message: null,
      }
    }

    console.error('Error adding connection:', error)
    return {
      error: 'Failed to add connection. Please try again.',
      message: null,
    }
  }
}


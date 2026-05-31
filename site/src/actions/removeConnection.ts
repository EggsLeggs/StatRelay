'use server'

import { APIError } from 'payload'

import {
  acquireUserBotMutationLock,
  releaseUserBotMutationLock,
} from '@/lib/bot-mutation-lock'
import { getPayloadUser, payloadClient } from '@/lib/payload'
import type { Bot, SupportedConnection } from '@/payload/payload-types'

type ConnectionEntry = NonNullable<Bot['connections']>[number]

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

      const filteredConnections = existingConnections.filter((conn: ConnectionEntry) => {
        const connId = typeof conn.supportedConnection === 'string'
          ? conn.supportedConnection
          : (conn.supportedConnection as SupportedConnection).id
        return connId !== supportedConnectionId
      })

      if (filteredConnections.length === existingConnections.length) {
        return {
          error: 'Connection not found',
          message: null,
        }
      }

      await payloadClient.update({
        collection: 'bots',
        id: botId,
        data: {
          connections: filteredConnections,
        },
        overrideAccess: false,
        user,
      })

      return {
        error: null,
        message: 'Connection removed successfully',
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

    console.error('Error removing connection:', error)
    return {
      error: 'Failed to remove connection. Please try again.',
      message: null,
    }
  }
}


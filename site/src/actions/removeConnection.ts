'use server'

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
    // Fetch the bot with ownership verification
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

    // Filter out the connection to remove
    const filteredConnections = existingConnections.filter((conn: ConnectionEntry) => {
      const connId = typeof conn.supportedConnection === 'string'
        ? conn.supportedConnection
        : (conn.supportedConnection as SupportedConnection).id
      return connId !== supportedConnectionId
    })

    // Check if anything was actually removed
    if (filteredConnections.length === existingConnections.length) {
      return {
        error: 'Connection not found',
        message: null,
      }
    }

    // Update the bot with the filtered connections array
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
  } catch (error) {
    console.error('Error removing connection:', error)
    return {
      error: 'Failed to remove connection. Please try again.',
      message: null,
    }
  }
}


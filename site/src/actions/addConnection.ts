'use server'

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

    // Check for duplicate connections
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

    // Append new connection
    const updatedConnections = [
      ...existingConnections,
      {
        supportedConnection: supportedConnectionId,
        connectionAuthToken: connectionAuthToken.trim(),
      },
    ]

    // Update the bot with the new connections array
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
  } catch (error) {
    console.error('Error adding connection:', error)
    return {
      error: 'Failed to add connection. Please try again.',
      message: null,
    }
  }
}


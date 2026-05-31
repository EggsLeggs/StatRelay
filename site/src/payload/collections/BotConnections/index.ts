import type { CollectionConfig } from 'payload'

import {
  decryptConnectionApiToken,
  encryptConnectionApiToken,
  isEncryptedConnectionApiToken,
} from '@/lib/connection-api-token'
import { mapBotConnectionError } from '@/lib/bot-connection-errors'
import isBotOwner from './access/isBotOwner'

const DUPLICATE_CONNECTION_MESSAGE = 'This bot is already connected to that integration.'

export const BotConnections: CollectionConfig = {
  slug: 'botConnections',
  access: {
    create: isBotOwner,
    delete: isBotOwner,
    read: isBotOwner,
    update: isBotOwner,
  },
  admin: {
    defaultColumns: ['bot', 'integration', 'enabled', 'relaying'],
    useAsTitle: 'id',
  },
  fields: [
    {
      name: 'bot',
      type: 'relationship',
      relationTo: 'bots',
      required: true,
      index: true,
    },
    {
      name: 'integration',
      type: 'relationship',
      relationTo: 'supportedConnections',
      required: true,
      index: true,
    },
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'relaying',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'lastRelayAt',
      type: 'date',
    },
    {
      name: 'apiToken',
      type: 'text',
      admin: {
        description: 'Per-integration API token or credentials for relaying stats.',
      },
      hooks: {
        beforeChange: [
          ({ value }) => {
            if (typeof value !== 'string' || !value.trim()) {
              return value
            }

            if (isEncryptedConnectionApiToken(value)) {
              return value
            }

            return encryptConnectionApiToken(value)
          },
        ],
        afterRead: [
          ({ value, req }) => {
            if (typeof value !== 'string' || !value) {
              return value
            }

            if (!isEncryptedConnectionApiToken(value)) {
              return value
            }

            try {
              return decryptConnectionApiToken(value)
            } catch (error) {
              req.payload.logger.warn({
                err: error,
                msg: 'Failed to decrypt botConnections.apiToken',
              })
              return null
            }
          },
        ],
      },
    },
  ],
  timestamps: true,
  hooks: {
    beforeChange: [
      async ({ data, operation, req, originalDoc }) => {
        if (operation !== 'create' && operation !== 'update') return data

        const botId =
          typeof data.bot === 'string' ? data.bot : data.bot?.id ?? originalDoc?.bot
        const integrationId =
          typeof data.integration === 'string'
            ? data.integration
            : data.integration?.id ?? originalDoc?.integration

        if (!botId || !integrationId) return data

        const existing = await req.payload.find({
          collection: 'botConnections',
          where: {
            and: [
              { bot: { equals: botId } },
              { integration: { equals: integrationId } },
              ...(operation === 'update' && originalDoc?.id
                ? [{ id: { not_equals: originalDoc.id } }]
                : []),
            ],
          },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })

        if (existing.totalDocs > 0) {
          throw new Error(DUPLICATE_CONNECTION_MESSAGE)
        }

        return data
      },
    ],
    afterError: [
      ({ error, result }) => {
        const mapped = mapBotConnectionError(error)

        if (!mapped) {
          return
        }

        return {
          response: {
            ...result,
            errors: [{ message: mapped }],
          },
          status: 409,
        }
      },
    ],
  },
}

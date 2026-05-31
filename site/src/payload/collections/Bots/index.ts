import type { CollectionConfig, PayloadRequest } from 'payload'
import { APIError } from 'payload'

import { canCreateBot, canSetBotActive } from '@/lib/billing'
import {
  acquireUserBotMutationLock,
  releaseUserBotMutationLock,
} from '@/lib/bot-mutation-lock'
import type { Bot, User } from '@/payload/payload-types'

import ownerOrAdmin from './access/collection/owner'
import { getNewBotInfo, postNewBotInfo } from './endpoints/details'
import { postBotRelay } from './endpoints/relay'
import { isValidDiscordSnowflake } from '@/lib/isValidUrl'

async function getOwnerBots(req: PayloadRequest, ownerId: string) {
  const result = await req.payload.find({
    collection: 'bots',
    where: {
      owner: { equals: ownerId },
    },
    limit: 100,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  return result.docs as Bot[]
}

async function getOwnerUser(req: PayloadRequest, ownerId: string): Promise<User> {
  return req.payload.findByID({
    collection: 'users',
    id: ownerId,
    depth: 0,
    overrideAccess: true,
  }) as Promise<User>
}

async function runBotLimitChecksWithLock(
  req: PayloadRequest,
  ownerId: string,
  check: () => Promise<void>,
): Promise<void> {
  let lockOwnerId: string | undefined

  try {
    await acquireUserBotMutationLock(req.payload, ownerId)
    lockOwnerId = ownerId
    await check()
    req.context = { ...(req.context ?? {}), botMutationLockOwnerId: ownerId }
    lockOwnerId = undefined
  } finally {
    if (lockOwnerId) {
      await releaseUserBotMutationLock(req.payload, lockOwnerId)
    }
  }
}

export const Bots: CollectionConfig = {
  slug: 'bots',
  access: {
    create: () => false, // TODO: Admin only
    delete: ownerOrAdmin,
    read: ownerOrAdmin, // TODO: Admin only
    update: ownerOrAdmin,
  },
  admin: {
    useAsTitle: 'name',
    group: 'User Collections',
  },
  fields: [
    {
      name: 'botId',
      type: 'text',
      validate: (value: string | undefined | null) =>
        value == null || value === '' || isValidDiscordSnowflake(value)
          ? true
          : 'Bot ID must be numeric.',
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'avatar',
      type: 'text',
      required: true,
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      hasMany: false,
    },
    {
      name: 'authTokenHash',
      type: 'text',
      access: {
        read: () => false,
      },
      admin: {
        hidden: true,
        readOnly: true,
        description: 'Hashed bearer token for posting stats to StatRelay.',
      },
    },
    {
      name: 'userCount',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'serverCount',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'shardCount',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'statsUpdatedAt',
      type: 'date',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'connectionsFlowLayout',
      type: 'array',
      admin: {
        hidden: true,
        description: 'Saved node positions for the connections flow canvas.',
      },
      fields: [
        {
          name: 'id',
          type: 'text',
          required: true,
        },
        {
          name: 'x',
          type: 'number',
          required: true,
        },
        {
          name: 'y',
          type: 'number',
          required: true,
        },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      async ({ req, operation, data, originalDoc }) => {
        const ownerId =
          typeof data.owner === 'string'
            ? data.owner
            : data.owner?.id ??
              (typeof originalDoc?.owner === 'string'
                ? originalDoc.owner
                : originalDoc?.owner?.id) ??
              req.user?.id

        if (!ownerId) {
          return data
        }

        if (operation === 'create' && req.user) {
          data.owner = req.user.id

          await runBotLimitChecksWithLock(req, req.user.id, async () => {
            const ownerBots = await getOwnerBots(req, req.user!.id)
            const owner = await getOwnerUser(req, req.user!.id)
            const createCheck = canCreateBot(owner, ownerBots.length)

            if (!createCheck.allowed) {
              throw new APIError(createCheck.reason ?? 'Bot limit reached.', 403)
            }

            if (data.active !== false) {
              const activeCheck = canSetBotActive(owner, ownerBots, null, true)

              if (!activeCheck.allowed) {
                throw new APIError(activeCheck.reason ?? 'Cannot activate bot.', 403)
              }
            }
          })
        }

        if (data.active === true) {
          await runBotLimitChecksWithLock(req, ownerId, async () => {
            const owner = await getOwnerUser(req, ownerId)
            const ownerBots = await getOwnerBots(req, ownerId)
            const targetBotId = originalDoc?.id

            if (targetBotId) {
              const activeCheck = canSetBotActive(owner, ownerBots, targetBotId, true)

              if (!activeCheck.allowed) {
                throw new APIError(activeCheck.reason ?? 'Cannot activate bot.', 403)
              }
            }
          })
        }

        return data
      },
    ],
    afterChange: [
      async ({ req }) => {
        const ownerId = req.context?.botMutationLockOwnerId as string | undefined
        if (!ownerId) {
          return
        }

        await releaseUserBotMutationLock(req.payload, ownerId)
        delete req.context!.botMutationLockOwnerId
      },
    ],
  },
  endpoints: [getNewBotInfo, postNewBotInfo, postBotRelay],
  timestamps: true,
}

import type { Payload } from 'payload'

import { FREE_MAX_ACTIVE_BOTS, isBotActive } from '@/lib/billing'
import type { Bot } from '@/payload/payload-types'

export async function enforceFreePlanActiveBotLimit(
  payload: Payload,
  ownerId: string,
): Promise<number> {
  const result = await payload.find({
    collection: 'bots',
    where: {
      owner: { equals: ownerId },
    },
    sort: 'createdAt',
    limit: 100,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  const activeBots = (result.docs as Bot[]).filter(isBotActive)

  if (activeBots.length <= FREE_MAX_ACTIVE_BOTS) {
    return 0
  }

  const botsToDeactivate = activeBots.slice(FREE_MAX_ACTIVE_BOTS)

  await Promise.all(
    botsToDeactivate.map((bot) =>
      payload.update({
        collection: 'bots',
        id: bot.id,
        data: { active: false },
        overrideAccess: true,
      }),
    ),
  )

  return botsToDeactivate.length
}

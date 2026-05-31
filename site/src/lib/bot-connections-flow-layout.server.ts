import type { Payload } from 'payload'

import {
  isFlowLayoutSane,
  type FlowLayoutPosition,
} from '@/lib/connections-flow-layout'

export async function assertBotFlowLayoutAccess(
  payload: Payload,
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

export async function persistBotConnectionsFlowLayout(
  payload: Payload,
  user: { id: string },
  botId: string,
  layout: FlowLayoutPosition[] | null,
) {
  if (layout !== null && !isFlowLayoutSane(layout)) {
    throw new Error('Invalid flow layout')
  }

  await assertBotFlowLayoutAccess(payload, botId, user)

  await payload.update({
    collection: 'bots',
    id: botId,
    data: {
      connectionsFlowLayout: layout,
    },
    user,
    overrideAccess: false,
  })
}

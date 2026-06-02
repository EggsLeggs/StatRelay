'use server'

import { withAuthenticatedPayload } from '@/lib/payload-auth'
import { persistBotConnectionsFlowLayout } from '@/lib/bot-connections-flow-layout.server'
import type { FlowLayoutPosition } from '@/lib/connections-flow-layout'

type ActionResult = { error: string | null }

export async function updateBotConnectionsFlowLayout(
  botId: string,
  layout: FlowLayoutPosition[] | null,
): Promise<ActionResult> {
  try {
    await withAuthenticatedPayload(async ({ payload, user }) => {
      await persistBotConnectionsFlowLayout(payload, user, botId, layout)
    })
    return { error: null }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Failed to save flow layout',
    }
  }
}

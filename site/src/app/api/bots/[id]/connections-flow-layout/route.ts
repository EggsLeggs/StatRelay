import { NextResponse } from 'next/server'

import { normalizeFlowLayout } from '@/lib/connections-flow-layout'
import { persistBotConnectionsFlowLayout } from '@/lib/bot-connections-flow-layout.server'
import { withAuthenticatedPayload } from '@/lib/payload-auth'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params

    let body: { layout?: unknown }
    try {
      body = (await request.json()) as { layout?: unknown }
    } catch (parseErr) {
      if (parseErr instanceof SyntaxError) {
        return NextResponse.json({ error: 'Request body must be valid JSON' }, { status: 400 })
      }
      throw parseErr
    }

    const layout =
      body.layout === null || body.layout === undefined
        ? null
        : normalizeFlowLayout(body.layout)

    if (body.layout !== null && body.layout !== undefined && layout === null) {
      return NextResponse.json({ error: 'Invalid flow layout' }, { status: 400 })
    }

    await withAuthenticatedPayload(async ({ payload, user }) => {
      await persistBotConnectionsFlowLayout(payload, user, id, layout)
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to save flow layout'
    const status = message === 'Unauthorized' ? 401 : message.includes('access denied') ? 403 : 500
    return NextResponse.json({ error: message }, { status })
  }
}

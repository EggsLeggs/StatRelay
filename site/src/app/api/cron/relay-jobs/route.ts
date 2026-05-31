import { NextResponse } from 'next/server'

import { env } from '@/env'
import { runRelayJobs } from '@/lib/run-relay-jobs'
import { timingSafeEqualString } from '@/lib/timing-safe-equal'

export const maxDuration = 60

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!bearer || !timingSafeEqualString(bearer, env.CRON_SECRET)) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const result = await runRelayJobs()

  return NextResponse.json({
    ok: true,
    ...result,
  })
}

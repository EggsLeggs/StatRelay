import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import { env } from '@/env'

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!bearer || bearer !== env.CRON_SECRET) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const payload = await getPayload({ config })

  const result = await payload.jobs.run({
    allQueues: true,
    limit: 100,
  })

  return NextResponse.json({
    ok: true,
    ...result,
  })
}

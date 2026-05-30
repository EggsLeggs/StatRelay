import { NextResponse } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import { env } from '@/env'

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null
  const urlSecret = new URL(request.url).searchParams.get('secret')

  const provided = bearer ?? urlSecret
  if (!provided || provided !== env.CRON_SECRET) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  const payload = await getPayload({ config })

  const result = await payload.jobs.run({
    allQueues: true,
    limit: 25,
  })

  return NextResponse.json({
    ok: true,
    ...result,
  })
}

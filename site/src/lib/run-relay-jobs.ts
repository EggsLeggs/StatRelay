import type { Payload } from 'payload'

import { getReadyPayload } from '@/lib/payload'

export const RELAY_JOBS_BATCH_LIMIT = 100

export async function runRelayJobs(payload?: Payload) {
  const activePayload = payload ?? (await getReadyPayload())

  return activePayload.jobs.run({
    allQueues: true,
    limit: RELAY_JOBS_BATCH_LIMIT,
  })
}

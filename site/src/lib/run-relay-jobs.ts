import type { Payload } from 'payload'
import { getPayload } from 'payload'

import config from '@payload-config'

export const RELAY_JOBS_BATCH_LIMIT = 100

export async function runRelayJobs(payload?: Payload) {
  const activePayload = payload ?? (await getPayload({ config }))

  return activePayload.jobs.run({
    allQueues: true,
    limit: RELAY_JOBS_BATCH_LIMIT,
  })
}

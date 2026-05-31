import type { Payload } from 'payload'
import { waitUntil } from '@vercel/functions'

import { runRelayJobs } from '@/lib/run-relay-jobs'

export function triggerRelayJobs(payload: Payload, queued: number): void {
  if (queued <= 0) {
    return
  }

  waitUntil(runRelayJobs(payload))
}

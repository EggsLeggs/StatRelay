import type { Payload } from 'payload'

import type { PayloadJob, RelayLog } from '@/payload/payload-types'

type RelayConnectionJobInput = {
  relayLogId: string
  connectionId: string
}

function getRelayConnectionJobInput(job: PayloadJob): RelayConnectionJobInput | null {
  if (job.taskSlug !== 'relayConnection' || !job.input || typeof job.input !== 'object') {
    return null
  }

  const input = job.input as Record<string, unknown>
  if (typeof input.relayLogId !== 'string' || typeof input.connectionId !== 'string') {
    return null
  }

  return {
    relayLogId: input.relayLogId,
    connectionId: input.connectionId,
  }
}

export async function findPendingRelayJob(
  payload: Payload,
  connectionId: string,
): Promise<PayloadJob | null> {
  const result = await payload.find({
    collection: 'payload-jobs',
    where: {
      and: [
        { taskSlug: { equals: 'relayConnection' } },
        { 'input.connectionId': { equals: connectionId } },
        { completedAt: { exists: false } },
        { hasError: { not_equals: true } },
      ],
    },
    limit: 1,
    pagination: false,
    overrideAccess: true,
  })

  const job = result.docs[0] as PayloadJob | undefined
  if (!job || !getRelayConnectionJobInput(job)) {
    return null
  }

  return job
}

export async function retargetPendingRelayJob(
  payload: Payload,
  job: PayloadJob,
  relayLogId: string,
): Promise<void> {
  const input = getRelayConnectionJobInput(job)
  if (!input) return

  await payload.update({
    collection: 'payload-jobs',
    id: job.id,
    data: {
      input: {
        ...input,
        relayLogId,
      },
    },
    overrideAccess: true,
  })
}

export async function markRelayLogConnectionSuperseded(
  payload: Payload,
  relayLogId: string,
  connectionId: string,
): Promise<void> {
  const relayLog = await payload.findByID({
    collection: 'relayLogs',
    id: relayLogId,
    depth: 0,
    overrideAccess: true,
  })

  const connections = (relayLog.connections ?? []).map((entry) => {
    const entryConnectionId =
      typeof entry.connection === 'string' ? entry.connection : entry.connection?.id

    if (entryConnectionId !== connectionId) {
      return entry
    }

    return {
      ...entry,
      status: 'skipped' as const,
      skipReason: 'superseded' as const,
    }
  })

  await payload.update({
    collection: 'relayLogs',
    id: relayLogId,
    data: { connections: connections as RelayLog['connections'] },
    overrideAccess: true,
  })
}

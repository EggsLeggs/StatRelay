import type { Payload } from 'payload'

import type { RelayLog } from '@/payload/payload-types'

type ConnectionEntry = NonNullable<RelayLog['connections']>[number]

export function getConnectionEntryId(entry: ConnectionEntry): string {
  return typeof entry.connection === 'string' ? entry.connection : entry.connection.id
}

export async function updateRelayLogConnectionEntry(
  payload: Payload,
  relayLogId: string,
  connectionId: string,
  patch: Partial<ConnectionEntry>,
): Promise<void> {
  const $set: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  }

  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) {
      $set[`connections.$[entry].${key}`] = value
    }
  }

  if (Object.keys($set).length === 1) {
    return
  }

  const result = await payload.db.collections.relayLogs.updateOne(
    { _id: relayLogId },
    { $set },
    { arrayFilters: [{ 'entry.connection': connectionId }] },
  )

  if (result.matchedCount === 0) {
    throw new Error(`Relay log ${relayLogId} not found`)
  }

  if (result.modifiedCount === 0) {
    payload.logger.warn({
      relayLogId,
      connectionId,
      msg: 'No matching relay log connection entry updated',
    })
  }
}

export function computeRelayLogStatus(relayLog: RelayLog): RelayLog['status'] {
  if (relayLog.status === 'rejected') {
    return 'rejected'
  }

  const entries = relayLog.connections ?? []
  const actionable = entries.filter((entry) => entry.status !== 'skipped')

  if (actionable.length === 0) {
    return 'completed'
  }

  const terminal = actionable.filter(
    (entry) => entry.status === 'confirmed' || entry.status === 'failed',
  )

  if (terminal.length < actionable.length) {
    return 'processing'
  }

  const confirmed = actionable.filter((entry) => entry.status === 'confirmed')
  const failed = actionable.filter((entry) => entry.status === 'failed')

  if (failed.length === actionable.length) {
    return 'failed'
  }

  if (confirmed.length === actionable.length) {
    return 'completed'
  }

  return 'partial_failure'
}

export async function finalizeRelayLogStatus(
  payload: Payload,
  relayLogId: string,
): Promise<void> {
  const relayLog = (await payload.findByID({
    collection: 'relayLogs',
    id: relayLogId,
    depth: 0,
    overrideAccess: true,
  })) as RelayLog

  const status = computeRelayLogStatus(relayLog)
  const isTerminal = status !== 'processing' && status !== 'received'

  const filter: Record<string, unknown> = { _id: relayLogId }

  if (isTerminal) {
    filter.status = { $ne: 'rejected' }
  } else {
    filter.status = { $in: ['received', 'processing'] }
  }

  const $set: Record<string, unknown> = {
    status,
    updatedAt: new Date().toISOString(),
  }

  if (isTerminal && !relayLog.completedAt) {
    $set.completedAt = new Date().toISOString()
  }

  await payload.db.collections.relayLogs.updateOne(filter, { $set })
}

export function integrationRelayQueue(integrationId: string): string {
  return `relay-${integrationId}`
}

export const DEFAULT_RELAY_MIN_INTERVAL_MS = 1000

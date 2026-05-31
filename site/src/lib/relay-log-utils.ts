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
): Promise<RelayLog> {
  const relayLog = (await payload.findByID({
    collection: 'relayLogs',
    id: relayLogId,
    depth: 0,
    overrideAccess: true,
  })) as RelayLog

  const connections = (relayLog.connections ?? []).map((entry) => {
    if (getConnectionEntryId(entry) !== connectionId) {
      return entry
    }

    return { ...entry, ...patch }
  })

  return payload.update({
    collection: 'relayLogs',
    id: relayLogId,
    data: { connections },
    overrideAccess: true,
  }) as Promise<RelayLog>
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
): Promise<RelayLog> {
  const relayLog = (await payload.findByID({
    collection: 'relayLogs',
    id: relayLogId,
    depth: 0,
    overrideAccess: true,
  })) as RelayLog

  const status = computeRelayLogStatus(relayLog)
  const isTerminal = status !== 'processing' && status !== 'received'

  return payload.update({
    collection: 'relayLogs',
    id: relayLogId,
    data: {
      status,
      ...(isTerminal && !relayLog.completedAt
        ? { completedAt: new Date().toISOString() }
        : {}),
    },
    overrideAccess: true,
  }) as Promise<RelayLog>
}

export function integrationRelayQueue(integrationId: string): string {
  return `relay-${integrationId}`
}

export const DEFAULT_RELAY_MIN_INTERVAL_MS = 1000

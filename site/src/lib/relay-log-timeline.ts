import type { RelayLog } from '@/payload/payload-types'

export type RelayTimelineOutcome =
  | 'success'
  | 'partial'
  | 'failed'
  | 'rejected'
  | 'in_progress'

export type RelayTimelineProgress = {
  received: boolean
  sending: {
    active: boolean
    sent: string[]
    pending: string[]
  }
  confirmed: {
    active: boolean
    items: Array<{ name: string; ok: boolean; status?: number | null }>
  }
  outcome: RelayTimelineOutcome
}

function isTerminalConnectionStatus(status: string | null | undefined): boolean {
  return status === 'confirmed' || status === 'failed' || status === 'skipped'
}

export function getRelayTimelineProgress(relayLog: RelayLog): RelayTimelineProgress {
  const entries = relayLog.connections ?? []
  const actionable = entries.filter((entry) => entry.status !== 'skipped')

  const sent = entries
    .filter((entry) => entry.status === 'sending' || entry.status === 'confirmed' || entry.status === 'failed')
    .map((entry) => entry.integrationName)

  const pending = entries
    .filter((entry) => entry.status === 'pending')
    .map((entry) => entry.integrationName)

  const sendingActive = entries.some(
    (entry) => entry.status === 'pending' || entry.status === 'sending',
  )

  const confirmedItems = entries
    .filter((entry) => entry.status === 'confirmed' || entry.status === 'failed')
    .map((entry) => ({
      name: entry.integrationName,
      ok: entry.status === 'confirmed',
      status: entry.httpStatus,
    }))

  const awaitingResponse = entries.some((entry) => entry.status === 'sending')
  const hasPendingConfirm = actionable.some(
    (entry) => entry.status === 'pending' || entry.status === 'sending',
  )
  const confirmedActive =
    awaitingResponse ||
    (confirmedItems.length > 0 && hasPendingConfirm) ||
    (actionable.length > 0 &&
      confirmedItems.length > 0 &&
      confirmedItems.length < actionable.length)

  let outcome: RelayTimelineOutcome = 'in_progress'

  if (relayLog.status === 'rejected') {
    outcome = 'rejected'
  } else if (relayLog.status === 'completed') {
    outcome = 'success'
  } else if (relayLog.status === 'partial_failure') {
    outcome = 'partial'
  } else if (relayLog.status === 'failed') {
    outcome = 'failed'
  } else if (
    actionable.length > 0 &&
    actionable.every((entry) => isTerminalConnectionStatus(entry.status))
  ) {
    const failed = actionable.filter((entry) => entry.status === 'failed')
    if (failed.length === actionable.length) {
      outcome = 'failed'
    } else if (failed.length > 0) {
      outcome = 'partial'
    } else {
      outcome = 'success'
    }
  }

  return {
    received: true,
    sending: {
      active: sendingActive,
      sent,
      pending,
    },
    confirmed: {
      active: confirmedActive,
      items: confirmedItems,
    },
    outcome,
  }
}

export function getRelayLogIntegrationNames(relayLog: RelayLog): string[] {
  return (relayLog.connections ?? [])
    .filter((entry) => entry.status !== 'skipped')
    .map((entry) => entry.integrationName)
}

export function getRelayLogBotId(relayLog: RelayLog): string {
  return typeof relayLog.bot === 'string' ? relayLog.bot : relayLog.bot.id
}

export function getRelayLogBotName(relayLog: RelayLog): string {
  if (typeof relayLog.bot === 'string') {
    return relayLog.bot
  }
  return relayLog.bot.name ?? 'Unknown bot'
}

export function isRelayLogInProgress(relayLog: RelayLog): boolean {
  return relayLog.status === 'received' || relayLog.status === 'processing'
}

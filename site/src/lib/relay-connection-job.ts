import type { TaskHandler } from 'payload'

import { isBotActive } from '@/lib/billing'
import {
  DEFAULT_RELAY_MIN_INTERVAL_MS,
  finalizeRelayLogStatus,
  getConnectionEntryId,
  integrationRelayQueue,
  updateRelayLogConnectionEntry,
} from '@/lib/relay-log-utils'
import { sendRelayRequest, type RelayStats } from '@/lib/relay-stats'
import type { Bot, BotConnection, RelayLog, SupportedConnection } from '@/payload/payload-types'

export const relayConnectionTaskHandler: TaskHandler<'relayConnection'> = async ({
  input,
  req,
}) => {
  const { relayLogId, connectionId } = input

  const relayLog = (await req.payload.findByID({
    collection: 'relayLogs',
    id: relayLogId,
    depth: 1,
    overrideAccess: true,
  })) as RelayLog

  const entry = relayLog.connections?.find(
    (item) => getConnectionEntryId(item) === connectionId,
  )

  if (
    !entry ||
    entry.status === 'skipped' ||
    entry.status === 'confirmed' ||
    entry.status === 'failed'
  ) {
    return { output: { skipped: true } }
  }

  const botConnection = (await req.payload.findByID({
    collection: 'botConnections',
    id: connectionId,
    depth: 1,
    overrideAccess: true,
  })) as BotConnection

  if (botConnection.enabled === false) {
    await updateRelayLogConnectionEntry(req.payload, relayLogId, connectionId, {
      status: 'skipped',
      skipReason: 'disabled',
    })
    await finalizeRelayLogStatus(req.payload, relayLogId)
    return { output: { skipped: true } }
  }

  if (!botConnection.apiToken?.trim()) {
    await updateRelayLogConnectionEntry(req.payload, relayLogId, connectionId, {
      status: 'skipped',
      skipReason: 'unconfigured',
    })
    await finalizeRelayLogStatus(req.payload, relayLogId)
    return { output: { skipped: true } }
  }

  const bot =
    typeof relayLog.bot === 'string'
      ? ((await req.payload.findByID({
          collection: 'bots',
          id: relayLog.bot,
          depth: 0,
          overrideAccess: true,
        })) as Bot)
      : relayLog.bot

  if (!isBotActive(bot)) {
    await updateRelayLogConnectionEntry(req.payload, relayLogId, connectionId, {
      status: 'skipped',
      skipReason: 'bot_inactive',
    })
    await finalizeRelayLogStatus(req.payload, relayLogId)
    return { output: { skipped: true } }
  }

  const integration =
    typeof botConnection.integration === 'string'
      ? ((await req.payload.findByID({
          collection: 'supportedConnections',
          id: botConnection.integration,
          depth: 0,
          overrideAccess: true,
        })) as SupportedConnection)
      : botConnection.integration

  if (!integration?.apiConfiguration?.postStats) {
    await updateRelayLogConnectionEntry(req.payload, relayLogId, connectionId, {
      status: 'failed',
      error: 'Integration is missing post stats configuration.',
      confirmedAt: new Date().toISOString(),
    })
    await finalizeRelayLogStatus(req.payload, relayLogId)
    return { output: { ok: false } }
  }

  const minInterval =
    integration.apiConfiguration.relayMinIntervalMs ?? DEFAULT_RELAY_MIN_INTERVAL_MS
  const lastSentAt = integration.apiConfiguration.lastRelaySentAt
  const now = Date.now()

  if (lastSentAt) {
    const nextAllowed = new Date(lastSentAt).getTime() + minInterval
    if (now < nextAllowed) {
      await req.payload.jobs.queue({
        task: 'relayConnection',
        input: { relayLogId, connectionId },
        queue: integrationRelayQueue(integration.id),
        waitUntil: new Date(nextAllowed),
      })
      return { output: { rateLimited: true } }
    }
  }

  await req.payload.update({
    collection: 'supportedConnections',
    id: integration.id,
    data: {
      apiConfiguration: {
        ...integration.apiConfiguration,
        lastRelaySentAt: new Date(now).toISOString(),
      },
    },
    overrideAccess: true,
  })

  const sentAt = new Date().toISOString()

  await updateRelayLogConnectionEntry(req.payload, relayLogId, connectionId, {
    status: 'sending',
    sentAt,
  })

  await req.payload.update({
    collection: 'relayLogs',
    id: relayLogId,
    data: { status: 'processing' },
    overrideAccess: true,
  })

  const stats: RelayStats = {
    serverCount: relayLog.stats?.serverCount ?? 0,
    shardCount: relayLog.stats?.shardCount ?? 0,
    userCount: relayLog.stats?.userCount ?? 0,
  }

  const result = await sendRelayRequest(bot, integration, botConnection, stats)
  const confirmedAt = new Date().toISOString()

  await updateRelayLogConnectionEntry(req.payload, relayLogId, connectionId, {
    status: result.ok ? 'confirmed' : 'failed',
    confirmedAt,
    httpStatus: result.status,
    error: result.error,
    responseSnippet: result.responseSnippet,
  })

  await req.payload.update({
    collection: 'botConnections',
    id: connectionId,
    data: {
      relaying: result.ok,
      lastRelayAt: result.ok ? confirmedAt : undefined,
    },
    overrideAccess: true,
  })

  await finalizeRelayLogStatus(req.payload, relayLogId)

  return {
    output: {
      ok: result.ok,
      status: result.status,
    },
  }
}

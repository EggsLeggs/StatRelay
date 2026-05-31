import type { Payload } from 'payload'

import { canRelayStats, isBotActive } from '@/lib/billing'
import {
  findPendingRelayJob,
  markRelayLogConnectionSuperseded,
  retargetPendingRelayJob,
} from '@/lib/relay-job-utils'
import { integrationRelayQueue } from '@/lib/relay-log-utils'
import type { PartialRelayStats, RelayStats } from '@/lib/relay-stats'
import type { Bot, BotConnection, RelayLog, User } from '@/payload/payload-types'

export type RelayIntakeResult =
  | {
      ok: true
      httpStatus: 202
      relayLogId: string
      queued: number
      skipped: number
    }
  | {
      ok: false
      httpStatus: 403 | 402
      relayLogId: string
      code: 'bot_inactive' | 'subscription_required'
      message: string
      statsStored: boolean
    }

type ConnectionPlanEntry = NonNullable<RelayLog['connections']>[number]

function getIntegrationName(connection: BotConnection): string {
  const integration = connection.integration
  if (typeof integration === 'string') {
    return integration
  }
  return integration.displayName
}

function getIntegrationId(connection: BotConnection): string | null {
  const integration = connection.integration
  if (typeof integration === 'string') {
    return integration
  }
  return integration.id
}

function planConnectionEntry(
  connection: BotConnection,
  botActive: boolean,
): ConnectionPlanEntry {
  const base = {
    connection: connection.id,
    integrationName: getIntegrationName(connection),
  }

  if (!botActive) {
    return {
      ...base,
      status: 'skipped',
      skipReason: 'bot_inactive',
    }
  }

  if (connection.enabled === false) {
    return {
      ...base,
      status: 'skipped',
      skipReason: 'disabled',
    }
  }

  if (!connection.apiToken?.trim()) {
    return {
      ...base,
      status: 'skipped',
      skipReason: 'unconfigured',
    }
  }

  const integrationId = getIntegrationId(connection)
  const integration =
    typeof connection.integration === 'string' ? null : connection.integration

  if (!integrationId || !integration?.apiConfiguration?.postStats) {
    return {
      ...base,
      status: 'skipped',
      skipReason: 'unconfigured',
    }
  }

  return {
    ...base,
    status: 'pending',
  }
}

function resolveBillingServerCount(stats: RelayStats, bot: Bot): number {
  return Math.max(stats.serverCount, bot.serverCount ?? 0)
}

function resolveStatsToStore(statsToStore: PartialRelayStats, bot: Bot): PartialRelayStats {
  const stored: PartialRelayStats = { ...statsToStore }

  if (stored.serverCount !== undefined) {
    stored.serverCount = Math.max(stored.serverCount, bot.serverCount ?? 0)
  }

  return stored
}

async function storeBotStats(
  payload: Payload,
  botId: string,
  stats: PartialRelayStats,
  bot: Bot,
): Promise<Bot> {
  return payload.update({
    collection: 'bots',
    id: botId,
    data: {
      ...resolveStatsToStore(stats, bot),
      statsUpdatedAt: new Date().toISOString(),
    },
    overrideAccess: true,
  }) as Promise<Bot>
}

export async function processRelayIntake({
  payload,
  bot,
  owner,
  stats,
  statsToStore,
}: {
  payload: Payload
  bot: Bot
  owner: User
  stats: RelayStats
  statsToStore?: PartialRelayStats
}): Promise<RelayIntakeResult> {
  const storedStats = statsToStore ?? stats
  const receivedAt = new Date().toISOString()
  const botActive = isBotActive(bot)

  const connectionsResult = await payload.find({
    collection: 'botConnections',
    where: {
      bot: { equals: bot.id },
    },
    depth: 1,
    limit: 100,
    pagination: false,
    overrideAccess: true,
  })

  const connections = connectionsResult.docs as BotConnection[]
  const connectionEntries = connections.map((connection) =>
    planConnectionEntry(connection, botActive),
  )

  if (!botActive) {
    const relayLog = (await payload.create({
      collection: 'relayLogs',
      data: {
        bot: bot.id,
        owner: owner.id,
        status: 'rejected',
        rejectionCode: 'bot_inactive',
        stats,
        receivedAt,
        connections: connectionEntries,
        completedAt: receivedAt,
      },
      overrideAccess: true,
    })) as RelayLog

    return {
      ok: false,
      httpStatus: 403,
      relayLogId: relayLog.id,
      code: 'bot_inactive',
      message: 'Bot is inactive.',
      statsStored: false,
    }
  }

  const entitlementBot = { ...bot, serverCount: resolveBillingServerCount(stats, bot) }
  const relayCheck = canRelayStats(owner, entitlementBot)

  if (!relayCheck.allowed) {
    const relayLog = (await payload.create({
      collection: 'relayLogs',
      data: {
        bot: bot.id,
        owner: owner.id,
        status: 'rejected',
        rejectionCode: 'subscription_required',
        stats,
        receivedAt,
        connections: connectionEntries,
        completedAt: receivedAt,
      },
      overrideAccess: true,
    })) as RelayLog

    return {
      ok: false,
      httpStatus: 402,
      relayLogId: relayLog.id,
      code: 'subscription_required',
      message: relayCheck.reason ?? 'This bot cannot relay stats on StatRelay.',
      statsStored: false,
    }
  }

  await storeBotStats(payload, bot.id, storedStats, bot)

  const queueable = connectionEntries.filter((entry) => entry.status === 'pending')
  const initialStatus = queueable.length > 0 ? 'processing' : 'completed'

  const relayLog = (await payload.create({
    collection: 'relayLogs',
    data: {
      bot: bot.id,
      owner: owner.id,
      status: initialStatus,
      stats,
      receivedAt,
      connections: connectionEntries,
      ...(initialStatus === 'completed' ? { completedAt: receivedAt } : {}),
    },
    overrideAccess: true,
  })) as RelayLog

  let queued = 0

  for (const entry of queueable) {
    const connectionId =
      typeof entry.connection === 'string' ? entry.connection : entry.connection.id
    const connection = connections.find((item) => item.id === connectionId)
    if (!connection) continue

    const integrationId = getIntegrationId(connection)
    if (!integrationId) continue

    const pendingJob = await findPendingRelayJob(payload, connectionId)
    if (pendingJob) {
      const previousInput = pendingJob.input as { relayLogId?: string } | undefined
      if (previousInput?.relayLogId && previousInput.relayLogId !== relayLog.id) {
        await markRelayLogConnectionSuperseded(
          payload,
          previousInput.relayLogId,
          connectionId,
        )
      }

      await retargetPendingRelayJob(payload, pendingJob, relayLog.id)
      queued += 1
      continue
    }

    await payload.jobs.queue({
      task: 'relayConnection',
      input: {
        relayLogId: relayLog.id,
        connectionId,
      },
      queue: integrationRelayQueue(integrationId),
    })
    queued += 1
  }

  return {
    ok: true,
    httpStatus: 202,
    relayLogId: relayLog.id,
    queued,
    skipped: connectionEntries.length - queued,
  }
}

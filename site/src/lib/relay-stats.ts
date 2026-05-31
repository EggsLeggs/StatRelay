import type { Bot, BotConnection, SupportedConnection } from '@/payload/payload-types'
import type { StatField } from '@/lib/integration-stats'
import { fetchPublicRelayTarget } from '@/lib/relay-fetch'
import { isValidDiscordSnowflake } from '@/lib/isValidUrl'

export type RelayStats = {
  serverCount: number
  shardCount: number
  userCount: number
}

export type PartialRelayStats = Partial<RelayStats>

export type RelayResult = {
  connectionId: string
  integrationName: string
  ok: boolean
  status?: number
  error?: string
  responseSnippet?: string
}

function replacePlaceholders(value: string, replacements: Record<string, string>): string {
  return Object.entries(replacements).reduce(
    (result, [token, replacement]) => result.replaceAll(token, replacement),
    value,
  )
}

function resolveStatValue(field: StatField, stats: RelayStats): number {
  switch (field) {
    case ':serverCount':
      return stats.serverCount
    case ':shardCount':
      return stats.shardCount
    case ':userCount':
      return stats.userCount
  }
}

export function buildRelayBody(
  integration: SupportedConnection,
  stats: RelayStats,
): Record<string, number> {
  const body: Record<string, number> = {}

  for (const option of integration.apiConfiguration.postStats.bodyOptions) {
    body[option.key] = resolveStatValue(option.value, stats)
  }

  return body
}

export function buildRelayHeaders(
  integration: SupportedConnection,
  apiToken: string | null | undefined,
): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  for (const header of integration.apiConfiguration.postStats.headers) {
    headers[header.key] = replacePlaceholders(header.value, {
      ':token': apiToken ?? '',
    })
  }

  return headers
}

export function buildRelayUrl(integration: SupportedConnection, bot: Bot): string {
  const botId = bot.botId ?? bot.id
  const safeBotId = isValidDiscordSnowflake(botId) ? botId : encodeURIComponent(botId)

  const endpoint = replacePlaceholders(integration.apiConfiguration.postStats.endpoint, {
    ':bot_id': safeBotId,
  })

  const baseUrl = integration.apiConfiguration.apiBaseUrl.replace(/\/$/, '')
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`

  return `${baseUrl}${path}`
}

const RESPONSE_SNIPPET_MAX = 500

export async function sendRelayRequest(
  bot: Bot,
  integration: SupportedConnection,
  connection: BotConnection,
  stats: RelayStats,
): Promise<Omit<RelayResult, 'connectionId' | 'integrationName'>> {
  const url = buildRelayUrl(integration, bot)
  const headers = buildRelayHeaders(integration, connection.apiToken)
  const body = buildRelayBody(integration, stats)

  try {
    const response = await fetchPublicRelayTarget(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    })

    let responseSnippet: string | undefined
    try {
      const text = await response.text()
      if (text) {
        responseSnippet = text.slice(0, RESPONSE_SNIPPET_MAX)
      }
    } catch {
      // ignore response body read errors
    }

    return {
      ok: response.ok,
      status: response.status,
      error: response.ok ? undefined : `Integration returned ${response.status}`,
      responseSnippet,
    }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Relay request failed',
    }
  }
}

export async function relayStatsToConnections(
  bot: Bot,
  connections: BotConnection[],
  stats: RelayStats,
): Promise<RelayResult[]> {
  const results: RelayResult[] = []

  for (const connection of connections) {
    if (connection.enabled === false) {
      continue
    }

    const integration =
      typeof connection.integration === 'string' ? null : connection.integration

    if (!integration?.apiConfiguration?.postStats) {
      continue
    }

    const result = await sendRelayRequest(bot, integration, connection, stats)

    results.push({
      connectionId: connection.id,
      integrationName: integration.displayName,
      ...result,
    })
  }

  return results
}

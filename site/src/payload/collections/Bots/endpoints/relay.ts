import type { Endpoint, PayloadRequest } from 'payload'

import { processRelayIntake } from '@/lib/relay-intake'
import { verifyBotAuthToken } from '@/lib/bot-auth-token'
import type { PartialRelayStats, RelayStats } from '@/lib/relay-stats'
import type { Bot, User } from '@/payload/payload-types'

function jsonResponse(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

function parseBearerToken(req: PayloadRequest): string | null {
  const header = req.headers.get('authorization')
  if (!header?.startsWith('Bearer ')) {
    return null
  }

  return header.slice('Bearer '.length).trim() || null
}

const STAT_FIELDS = ['serverCount', 'shardCount', 'userCount'] as const

function parseStatsBody(body: unknown):
  | { ok: true; stats: PartialRelayStats }
  | { ok: false; message: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Request body must be a JSON object.' }
  }

  const record = body as Record<string, unknown>
  const stats: PartialRelayStats = {}

  for (const field of STAT_FIELDS) {
    if (record[field] === undefined) {
      continue
    }

    if (typeof record[field] !== 'number' || !Number.isFinite(record[field])) {
      return { ok: false, message: `${field} must be a finite number.` }
    }

    stats[field] = record[field] as number
  }

  if (Object.keys(stats).length === 0) {
    return { ok: false, message: 'At least one stat field is required.' }
  }

  return { ok: true, stats }
}

function resolveRelayStats(partial: PartialRelayStats, bot: Bot): RelayStats {
  return {
    serverCount: partial.serverCount ?? bot.serverCount ?? 0,
    shardCount: partial.shardCount ?? bot.shardCount ?? 0,
    userCount: partial.userCount ?? bot.userCount ?? 0,
  }
}

async function getBotWithOwner(req: PayloadRequest, botId: string) {
  const bot = (await req.payload.findByID({
    collection: 'bots',
    id: botId,
    depth: 1,
    overrideAccess: true,
  })) as Bot

  const owner =
    typeof bot.owner === 'string'
      ? await req.payload.findByID({
          collection: 'users',
          id: bot.owner,
          depth: 0,
          overrideAccess: true,
        })
      : (bot.owner as User | null)

  return { bot, owner }
}

export const postBotRelay: Endpoint = {
  path: '/:id/relay',
  method: 'post',
  handler: async (req) => {
    const { id } = req.routeParams as { id: string }

    if (!id) {
      return jsonResponse({ message: 'No bot id provided.' }, 400)
    }

    const token = parseBearerToken(req)
    if (!token) {
      return jsonResponse({ message: 'Missing or invalid Authorization header.' }, 401)
    }

    let body: unknown
    try {
      body = req.json ? await req.json() : null
    } catch {
      return jsonResponse({ message: 'Invalid JSON body.' }, 400)
    }

    const parsedStats = parseStatsBody(body)
    if (!parsedStats.ok) {
      return jsonResponse({ message: parsedStats.message }, 400)
    }

    let bot: Bot
    let owner: User | null

    try {
      const loaded = await getBotWithOwner(req, id)
      bot = loaded.bot
      owner = loaded.owner
    } catch {
      return jsonResponse({ message: 'Bot not found.' }, 404)
    }

    if (!owner) {
      return jsonResponse({ message: 'Bot owner not found.' }, 404)
    }

    if (!bot.authTokenHash || !verifyBotAuthToken(token, bot.authTokenHash)) {
      return jsonResponse({ message: 'Invalid auth token.' }, 401)
    }

    const result = await processRelayIntake({
      payload: req.payload,
      bot,
      owner,
      stats: resolveRelayStats(parsedStats.stats, bot),
      statsToStore: parsedStats.stats,
    })

    if (!result.ok) {
      return jsonResponse(
        {
          code: result.code,
          message: result.message,
          statsStored: result.statsStored,
          relayLogId: result.relayLogId,
        },
        result.httpStatus,
      )
    }

    return jsonResponse(
      {
        ok: true,
        relayLogId: result.relayLogId,
        queued: result.queued,
        skipped: result.skipped,
      },
      result.httpStatus,
    )
  },
}

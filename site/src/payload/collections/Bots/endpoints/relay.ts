import type { Endpoint, PayloadRequest } from 'payload'

import { verifyBotAuthToken } from '@/lib/bot-auth-token'
import { processRelayIntake } from '@/lib/relay-intake'
import { triggerRelayJobs } from '@/lib/trigger-relay-jobs'
import type { PartialRelayStats, RelayStats } from '@/lib/relay-stats'
import {
  checkBotRelayRateLimit,
  checkIpRelayRateLimit,
  getClientIp,
  RELAY_MAX_BODY_BYTES,
} from '@/lib/relay-rate-limit'
import type { Bot, User } from '@/payload/payload-types'

const AUTH_FAILURE_DELAY_MS = 50

function jsonResponse(body: unknown, status: number, headers?: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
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
const MAX_STAT_VALUE = 1_000_000_000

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

    if (record[field] < 0 || record[field] > MAX_STAT_VALUE) {
      return { ok: false, message: `${field} must be between 0 and ${MAX_STAT_VALUE}.` }
    }

    stats[field] = record[field] as number
  }

  if (typeof stats.serverCount !== 'number') {
    return { ok: false, message: 'serverCount is required.' }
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

async function delayAuthFailure(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, AUTH_FAILURE_DELAY_MS))
}

async function unauthorizedResponse(): Promise<Response> {
  await delayAuthFailure()
  return jsonResponse({ message: 'Invalid credentials.' }, 401)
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

    const contentLength = req.headers.get('content-length')
    if (contentLength) {
      const bytes = Number.parseInt(contentLength, 10)
      if (Number.isFinite(bytes) && bytes > RELAY_MAX_BODY_BYTES) {
        return jsonResponse({ message: 'Request body too large.' }, 413)
      }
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

    const clientIp = getClientIp(req.headers)
    const ipLimit = await checkIpRelayRateLimit(clientIp)
    if (!ipLimit.allowed) {
      const retryAfterSec = Math.ceil((ipLimit.retryAfterMs ?? 1000) / 1000)
      return jsonResponse(
        { message: 'Too many requests. Try again later.' },
        429,
        { 'Retry-After': String(retryAfterSec) },
      )
    }

    let bot: Bot
    let owner: User | null

    try {
      const loaded = await getBotWithOwner(req, id)
      bot = loaded.bot
      owner = loaded.owner
    } catch {
      return unauthorizedResponse()
    }

    if (!owner || !bot.authTokenHash || !verifyBotAuthToken(token, bot.authTokenHash)) {
      return unauthorizedResponse()
    }

    const botLimit = checkBotRelayRateLimit(bot)
    if (!botLimit.allowed) {
      const retryAfterSec = Math.ceil((botLimit.retryAfterMs ?? 1000) / 1000)
      return jsonResponse(
        { message: 'Relay requests are too frequent for this bot.' },
        429,
        { 'Retry-After': String(retryAfterSec) },
      )
    }

    await req.payload.update({
      collection: 'bots',
      id: bot.id,
      data: { statsUpdatedAt: new Date().toISOString() },
      overrideAccess: true,
    })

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

    triggerRelayJobs(req.payload, result.queued)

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

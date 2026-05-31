import mongoose from 'mongoose'
import type { Payload } from 'payload'

import { DEFAULT_RELAY_MIN_INTERVAL_MS } from '@/lib/relay-log-utils'
import type { Bot, SupportedConnection } from '@/payload/payload-types'

/** Minimum interval between accepted relay requests per bot. */
export const MIN_BOT_RELAY_INTERVAL_MS = 10_000

/** IP rate limit window and max requests within the window. */
const IP_RATE_LIMIT_WINDOW_MS = 60_000
const IP_RATE_LIMIT_MAX_REQUESTS = 30

const IP_RATE_LIMIT_COLLECTION = 'relay_ip_rate_limits'

let ipRateLimitIndexEnsured = false

async function ensureIpRateLimitIndex(): Promise<void> {
  if (ipRateLimitIndexEnsured) return

  const db = mongoose.connection.db
  if (!db) return

  const collection = db.collection(IP_RATE_LIMIT_COLLECTION)
  const desiredTtlSeconds = Math.ceil(IP_RATE_LIMIT_WINDOW_MS / 1000)

  try {
    await collection.createIndex({ createdAt: 1 }, { expireAfterSeconds: desiredTtlSeconds })
    ipRateLimitIndexEnsured = true
  } catch (error) {
    const indexes = await collection.indexes()
    const createdAtIndex = indexes.find((index) => index.key?.createdAt === 1)

    if (createdAtIndex?.expireAfterSeconds === desiredTtlSeconds) {
      ipRateLimitIndexEnsured = true
      return
    }

    console.warn(
      `[relay-rate-limit] Failed to ensure TTL index on ${IP_RATE_LIMIT_COLLECTION}:`,
      error,
      createdAtIndex
        ? `existing createdAt index has expireAfterSeconds=${createdAtIndex.expireAfterSeconds ?? 'none'}`
        : 'no createdAt index found',
    )
  }
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }

  const realIp = headers.get('x-real-ip')?.trim()
  if (realIp) return realIp

  return 'unknown'
}

export function checkBotRelayRateLimit(bot: Pick<Bot, 'statsUpdatedAt'>): {
  allowed: boolean
  retryAfterMs?: number
} {
  if (!bot.statsUpdatedAt) {
    return { allowed: true }
  }

  const lastAccepted = new Date(bot.statsUpdatedAt).getTime()
  const elapsed = Date.now() - lastAccepted

  if (elapsed >= MIN_BOT_RELAY_INTERVAL_MS) {
    return { allowed: true }
  }

  return {
    allowed: false,
    retryAfterMs: MIN_BOT_RELAY_INTERVAL_MS - elapsed,
  }
}

export async function checkIpRelayRateLimit(ip: string): Promise<{
  allowed: boolean
  retryAfterMs?: number
}> {
  if (ip === 'unknown') {
    return { allowed: true }
  }

  const db = mongoose.connection.db
  if (!db) {
    return { allowed: true }
  }

  await ensureIpRateLimitIndex()

  const col = db.collection(IP_RATE_LIMIT_COLLECTION)
  const windowStart = new Date(Date.now() - IP_RATE_LIMIT_WINDOW_MS)

  const recentCount = await col.countDocuments({
    ip,
    createdAt: { $gte: windowStart },
  })

  if (recentCount >= IP_RATE_LIMIT_MAX_REQUESTS) {
    const oldest = await col.findOne(
      { ip, createdAt: { $gte: windowStart } },
      { sort: { createdAt: 1 } },
    )
    const retryAfterMs = oldest
      ? Math.max(0, oldest.createdAt.getTime() + IP_RATE_LIMIT_WINDOW_MS - Date.now())
      : IP_RATE_LIMIT_WINDOW_MS

    return { allowed: false, retryAfterMs }
  }

  await col.insertOne({ ip, createdAt: new Date() })
  return { allowed: true }
}

export const RELAY_MAX_BODY_BYTES = 1024

type ClaimRelaySendSlotResult =
  | { claimed: true }
  | { claimed: false; retryAt: Date }

export async function claimRelaySendSlot(
  payload: Payload,
  integrationId: string,
  minIntervalMs: number = DEFAULT_RELAY_MIN_INTERVAL_MS,
): Promise<ClaimRelaySendSlotResult> {
  const now = Date.now()
  const cutoff = new Date(now - minIntervalMs).toISOString()
  const sentAt = new Date(now).toISOString()

  const result = await payload.db.collections.supportedConnections.updateOne(
    {
      _id: integrationId,
      $or: [
        { 'apiConfiguration.lastRelaySentAt': { $exists: false } },
        { 'apiConfiguration.lastRelaySentAt': null },
        { 'apiConfiguration.lastRelaySentAt': { $lte: cutoff } },
      ],
    },
    {
      $set: {
        'apiConfiguration.lastRelaySentAt': sentAt,
        updatedAt: sentAt,
      },
    },
  )

  if (result.modifiedCount === 1) {
    return { claimed: true }
  }

  const integration = (await payload.findByID({
    collection: 'supportedConnections',
    id: integrationId,
    depth: 0,
    overrideAccess: true,
  })) as SupportedConnection

  const lastSentAt = integration.apiConfiguration?.lastRelaySentAt
  const retryAt = lastSentAt
    ? new Date(new Date(lastSentAt).getTime() + minIntervalMs)
    : new Date(now + minIntervalMs)

  return { claimed: false, retryAt }
}

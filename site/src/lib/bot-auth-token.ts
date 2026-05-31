import crypto from 'node:crypto'

import { env } from '@/env'

const TOKEN_PREFIX = 'sr_'

/** Shown on the bot API page when a token exists but is not revealed. */
export const MASKED_AUTH_TOKEN_DISPLAY = `${TOKEN_PREFIX}************************`

/** Shown in connection side panels — prefix is unknown until the token is revealed on the API page. */
export const MASKED_CONNECTION_AUTH_TOKEN_DISPLAY = '************************'

export function generateBotAuthToken(): string {
  return `${TOKEN_PREFIX}${crypto.randomBytes(32).toString('base64url')}`
}

export function hashBotAuthToken(token: string): string {
  return crypto.createHmac('sha256', env.BOT_TOKEN_PEPPER).update(token).digest('hex')
}

function legacyHashBotAuthToken(token: string): string {
  return crypto.createHash('sha256').update(token).update(env.PAYLOAD_SECRET).digest('hex')
}

function timingSafeHashMatch(computed: string, hash: string): boolean {
  if (computed.length !== hash.length) {
    return false
  }

  return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hash))
}

export function verifyBotAuthToken(token: string, hash: string): boolean {
  if (timingSafeHashMatch(hashBotAuthToken(token), hash)) {
    return true
  }

  return timingSafeHashMatch(legacyHashBotAuthToken(token), hash)
}

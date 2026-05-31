import crypto from 'crypto'
import qs from 'qs'
import { parseCookies, type PayloadRequest } from 'payload'

import { timingSafeEqualString } from '@/lib/timing-safe-equal'

export const OAUTH_CSRF_COOKIE = 'oauth-csrf'

export function isSafeRedirect(url: string, siteUrl: string): boolean {
  if (url.startsWith('/') && !url.startsWith('//')) return true
  try {
    return new URL(url).origin === new URL(siteUrl).origin
  } catch {
    return false
  }
}

export function createOAuthCsrfToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

export function buildOAuthStateWithCsrf(
  existingState: string | null | undefined,
  csrfToken: string,
): string {
  const stateObj =
    typeof existingState === 'string' && existingState.length > 0
      ? (qs.parse(existingState) as Record<string, unknown>)
      : {}
  stateObj.csrf = csrfToken
  return qs.stringify(stateObj)
}

export function buildOAuthCsrfCookie(csrfToken: string, serverURL: string): string {
  const isProduction = serverURL.startsWith('https://')
  return `${OAUTH_CSRF_COOKIE}=${csrfToken}; HttpOnly; Path=/; Max-Age=600; SameSite=Lax${isProduction ? '; Secure' : ''}`
}

export function buildExpiredOAuthCsrfCookie(serverURL: string): string {
  const isProduction = serverURL.startsWith('https://')
  return `${OAUTH_CSRF_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax${isProduction ? '; Secure' : ''}`
}

export function validateOAuthCsrf(req: PayloadRequest): boolean {
  const searchParams = req.query as { state?: string }
  const state =
    typeof searchParams.state === 'string' && searchParams.state.length > 0
      ? (qs.parse(searchParams.state) as Record<string, unknown>)
      : null

  if (!state || typeof state.csrf !== 'string') {
    return false
  }

  const cookieCsrf = parseCookies(req.headers).get(OAUTH_CSRF_COOKIE)
  return Boolean(cookieCsrf && timingSafeEqualString(cookieCsrf, state.csrf))
}

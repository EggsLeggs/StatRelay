import dns from 'node:dns/promises'
import { isIP } from 'node:net'

export function isValidHttpUrl(string: string | URL) {
  let url

  try {
    url = new URL(string)
  } catch (_) {
    return false
  }

  return url.protocol === 'http:' || url.protocol === 'https:'
}

const BLOCKED_RELAY_HOSTNAMES = new Set([
  'localhost',
  'metadata.google.internal',
  'metadata.goog',
])

function isPrivateIpv4(ip: string): boolean {
  const [a, b] = ip.split('.').map(Number)

  if (a === 10) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 127) return true
  if (a === 169 && b === 254) return true
  if (a === 0) return true

  return false
}

export function isPrivateIp(ip: string): boolean {
  const lower = ip.toLowerCase()
  const mappedPrefix = '::ffff:'

  if (lower.startsWith(mappedPrefix)) {
    const embeddedIpv4 = ip.slice(mappedPrefix.length)
    if (isIP(embeddedIpv4) === 4) {
      return isPrivateIpv4(embeddedIpv4)
    }
  }

  const version = isIP(ip)

  if (version === 4) {
    return isPrivateIpv4(ip)
  }

  if (version === 6) {
    if (lower === '::1') return true
    if (lower.startsWith('fe80:')) return true
    if (lower.startsWith('fc') || lower.startsWith('fd')) return true

    return false
  }

  return false
}

/** Strip IPv6 literal brackets from `URL.hostname` (e.g. `[::1]` → `::1`). */
export function normalizeRelayHostname(hostname: string): string {
  const lower = hostname.toLowerCase()

  if (lower.startsWith('[') && lower.endsWith(']')) {
    return lower.slice(1, -1)
  }

  return lower
}

function isBlockedRelayHostname(hostname: string): boolean {
  const normalized = normalizeRelayHostname(hostname).replace(/\.$/, '')

  if (BLOCKED_RELAY_HOSTNAMES.has(normalized)) {
    return true
  }

  if (normalized.endsWith('.local') || normalized.endsWith('.internal')) {
    return true
  }

  return false
}

export function isValidRelayApiBaseUrl(value: string | URL): boolean {
  let url: URL

  try {
    url = new URL(value)
  } catch {
    return false
  }

  if (url.protocol !== 'https:') {
    return false
  }

  const hostname = normalizeRelayHostname(url.hostname)

  if (isBlockedRelayHostname(hostname)) {
    return false
  }

  if (isIP(hostname)) {
    return !isPrivateIp(hostname)
  }

  return true
}

export function isValidRelayEndpoint(value: string | undefined | null): boolean {
  if (typeof value !== 'string' || !value.startsWith('/')) {
    return false
  }

  if (value.includes('..') || value.includes('\\')) {
    return false
  }

  return true
}

export async function assertPublicRelayTarget(url: string): Promise<void> {
  if (!isValidRelayApiBaseUrl(url)) {
    throw new Error('Relay target URL is not allowed.')
  }

  const hostname = normalizeRelayHostname(new URL(url).hostname)

  if (isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error('Relay target URL is not allowed.')
    }
    return
  }

  const addresses = await dns.lookup(hostname, { all: true, verbatim: true })

  for (const { address } of addresses) {
    if (isPrivateIp(address)) {
      throw new Error('Relay target resolves to a private IP address.')
    }
  }
}

export function isValidDiscordSnowflake(value: string | undefined | null): boolean {
  return typeof value === 'string' && /^\d{17,20}$/.test(value)
}

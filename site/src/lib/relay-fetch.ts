import dns from 'node:dns/promises'
import { isIP } from 'node:net'
import { Agent, fetch as undiciFetch, type RequestInit as UndiciRequestInit } from 'undici'

import {
  isPrivateIp,
  isValidRelayApiBaseUrl,
  normalizeRelayHostname,
} from '@/lib/isValidUrl'

const RELAY_FETCH_TIMEOUT_MS = 30_000
const MAX_REDIRECTS = 5

type RelayFetchInit = Omit<UndiciRequestInit, 'redirect' | 'dispatcher' | 'signal'>

export type RelayFetchResult = {
  status: number
  ok: boolean
  bodyText: string
}

type UndiciResponse = Awaited<ReturnType<typeof undiciFetch>>

async function readLimitedBody(response: UndiciResponse, maxBytes: number): Promise<string> {
  try {
    const text = await response.text()
    return text.slice(0, maxBytes)
  } catch {
    return ''
  }
}

async function drainResponseBody(response: UndiciResponse): Promise<void> {
  try {
    await response.text()
  } catch {
    // ignore body drain errors
  }
}

async function resolvePublicRelayAddresses(hostname: string): Promise<string[]> {
  const normalized = normalizeRelayHostname(hostname)

  if (isIP(normalized)) {
    if (isPrivateIp(normalized)) {
      throw new Error('Relay target URL is not allowed.')
    }

    return [normalized]
  }

  const addresses = await dns.lookup(normalized, { all: true, verbatim: true })
  const publicAddresses: string[] = []

  for (const { address } of addresses) {
    if (isPrivateIp(address)) {
      throw new Error('Relay target resolves to a private IP address.')
    }

    publicAddresses.push(address)
  }

  if (publicAddresses.length === 0) {
    throw new Error('Relay target could not be resolved.')
  }

  return publicAddresses
}

function createPinnedRelayAgent(tlsServername: string, pinnedAddress: string): Agent {
  const family = isIP(pinnedAddress) === 6 ? 6 : 4
  const servername = normalizeRelayHostname(tlsServername)

  return new Agent({
    connect: {
      rejectUnauthorized: true,
      servername,
      lookup: (_hostname, _options, callback) => {
        callback(null, pinnedAddress, family)
      },
    },
  })
}

export async function fetchPublicRelayTarget(
  url: string,
  init: RelayFetchInit = {},
  maxBodyBytes = Infinity,
): Promise<RelayFetchResult> {
  if (!isValidRelayApiBaseUrl(url)) {
    throw new Error('Relay target URL is not allowed.')
  }

  let currentUrl = url
  let redirectCount = 0

  while (true) {
    const parsed = new URL(currentUrl)
    const addresses = await resolvePublicRelayAddresses(parsed.hostname)
    const pinnedAddress = addresses[0]!
    const agent = createPinnedRelayAgent(parsed.hostname, pinnedAddress)

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), RELAY_FETCH_TIMEOUT_MS)

      try {
        const response = await undiciFetch(currentUrl, {
          ...init,
          redirect: 'manual',
          dispatcher: agent,
          signal: controller.signal,
        })

        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get('location')

          if (!location) {
            const bodyText = await readLimitedBody(response, maxBodyBytes)
            return { status: response.status, ok: response.ok, bodyText }
          }

          await drainResponseBody(response)

          redirectCount += 1

          if (redirectCount > MAX_REDIRECTS) {
            throw new Error('Relay target exceeded maximum redirects.')
          }

          const nextUrl = new URL(location, currentUrl).toString()

          if (!isValidRelayApiBaseUrl(nextUrl)) {
            throw new Error('Relay target URL is not allowed.')
          }

          currentUrl = nextUrl
          continue
        }

        const bodyText = await readLimitedBody(response, maxBodyBytes)
        return { status: response.status, ok: response.ok, bodyText }
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          throw new Error('Relay request timed out.')
        }

        throw error
      } finally {
        clearTimeout(timeoutId)
      }
    } finally {
      await agent.close()
    }
  }
}

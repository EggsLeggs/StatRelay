import type { Payload } from 'payload'

import { isTransientMongoNetworkError } from '@/lib/mongodb-compat'
import type { RelayLog, SupportedConnection, User } from '@/payload/payload-types'

export type IntegrationBrandingByName = Record<
  string,
  SupportedConnection['branding']
>

export async function getIntegrationBrandingByName(
  payload: Payload,
  user: User,
): Promise<IntegrationBrandingByName> {
  const result = await payload.find({
    collection: 'supportedConnections',
    depth: 1,
    limit: 100,
    pagination: false,
    overrideAccess: false,
    user,
    select: {
      displayName: true,
      branding: true,
    },
  })

  const catalog: IntegrationBrandingByName = {}

  for (const integration of result.docs as SupportedConnection[]) {
    catalog[integration.displayName] = integration.branding
  }

  return catalog
}

export async function getRelayLogsForUser(
  payload: Payload,
  user: User,
  limit = 100,
): Promise<RelayLog[]> {
  const result = await payload.find({
    collection: 'relayLogs',
    where: {
      owner: { equals: user.id },
    },
    sort: '-receivedAt',
    depth: 1,
    limit,
    pagination: false,
    overrideAccess: false,
    user,
  })

  return result.docs as RelayLog[]
}

export async function getRelayLogForUser(
  payload: Payload,
  user: User,
  id: string,
): Promise<RelayLog | null> {
  try {
    return (await payload.findByID({
      collection: 'relayLogs',
      id,
      depth: 1,
      overrideAccess: false,
      user,
    })) as RelayLog
  } catch (error) {
    if (isTransientMongoNetworkError(error)) {
      throw error
    }
    return null
  }
}

import { getPayload, type Payload } from 'payload'
import { headers as getHeaders } from 'next/headers.js'
import config from '@payload-config'
import 'server-only'

import { env } from '@/env'
import {
  ensurePayloadDbReady,
  usesFirestoreMongoCompat,
  withMongoRetry,
} from '@/lib/mongodb-compat'

export async function getReadyPayload(): Promise<Payload> {
  const payload = await getPayload({ config })
  await ensurePayloadDbReady(payload)
  return payload
}

export async function reconnectReadyPayload(): Promise<void> {
  const payload = await getPayload({ config })
  if (typeof payload.db.connect === 'function') {
    await payload.db.connect({ hotReload: true })
  }
  await ensurePayloadDbReady(payload)
}

/** Retries transient Firestore connection errors. Use for read-only Payload work. */
export async function withPayloadRetry<T>(
  fn: (payload: Payload) => Promise<T>,
): Promise<T> {
  if (!usesFirestoreMongoCompat(env.MONGODB_URI)) {
    return fn(await getReadyPayload())
  }

  return withMongoRetry(async () => fn(await getReadyPayload()), reconnectReadyPayload)
}

export const payloadClient = await getReadyPayload()

export const getPayloadUser = async (headers?: Headers) => {
  return withPayloadRetry(async (payload) => {
    const resolvedHeaders = headers ?? (await getHeaders())
    const { user } = await payload.auth({ headers: resolvedHeaders })
    return user
  })
}

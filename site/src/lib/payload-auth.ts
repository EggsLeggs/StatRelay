import { headers as getHeaders } from 'next/headers'
import { getPayload, type Payload, type TypedUser } from 'payload'
import config from '@payload-config'

import { ensurePayloadDbReady, withMongoRetry } from '@/lib/mongodb-compat'

type AuthenticatedPayloadContext = {
  payload: Payload
  user: TypedUser
}

async function reconnectPayloadDb(): Promise<void> {
  const payload = await getPayload({ config })
  if (typeof payload.db.connect === 'function') {
    await payload.db.connect({ hotReload: true })
  }
  await ensurePayloadDbReady(payload)
}

async function getAuthenticatedPayloadContext(): Promise<AuthenticatedPayloadContext> {
  const payload = await getPayload({ config })
  await ensurePayloadDbReady(payload)
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  if (!user) {
    throw new Error('Unauthorized')
  }
  return { payload, user }
}

export async function getAuthenticatedPayload(): Promise<AuthenticatedPayloadContext> {
  return withMongoRetry(() => getAuthenticatedPayloadContext(), reconnectPayloadDb)
}

export async function withAuthenticatedPayload<T>(
  fn: (ctx: AuthenticatedPayloadContext) => Promise<T>,
): Promise<T> {
  return withMongoRetry(async () => {
    const ctx = await getAuthenticatedPayloadContext()
    return fn(ctx)
  }, reconnectPayloadDb)
}

import { headers as getHeaders } from 'next/headers'
import type { Payload, TypedUser } from 'payload'

import { ensurePayloadDbReady, withMongoRetry } from '@/lib/mongodb-compat'
import { getReadyPayload, reconnectReadyPayload } from '@/lib/payload'

type AuthenticatedPayloadContext = {
  payload: Payload
  user: TypedUser
}

async function getAuthenticatedPayloadContext(): Promise<AuthenticatedPayloadContext> {
  const payload = await getReadyPayload()
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  if (!user) {
    throw new Error('Unauthorized')
  }
  return { payload, user }
}

export async function getAuthenticatedPayload(): Promise<AuthenticatedPayloadContext> {
  return withMongoRetry(() => getAuthenticatedPayloadContext(), reconnectReadyPayload)
}

export async function withAuthenticatedPayload<T>(
  fn: (ctx: AuthenticatedPayloadContext) => Promise<T>,
): Promise<T> {
  const ctx = await withMongoRetry(
    () => getAuthenticatedPayloadContext(),
    reconnectReadyPayload,
  )
  await ensurePayloadDbReady(ctx.payload)
  return fn(ctx)
}

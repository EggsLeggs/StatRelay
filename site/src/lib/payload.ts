import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers.js'
import config from '@payload-config'
import 'server-only'

export const payloadClient = await getPayload({ config })

export const getPayloadUser = async (headers?: Headers) => {
  const resolvedHeaders = headers ?? (await getHeaders())
  const { user } = await payloadClient.auth({ headers: resolvedHeaders })
  return user
}

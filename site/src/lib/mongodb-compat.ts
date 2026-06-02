import { compatibilityOptions, type mongooseAdapter } from '@payloadcms/db-mongodb'
import type { ConnectOptions } from 'mongoose'
import type { Payload } from 'payload'

import { env } from '@/env'

type MongooseAdapterArgs = Parameters<typeof mongooseAdapter>[0]

const MONGO_NETWORK_RETRY_ATTEMPTS = 5

export function usesFirestoreMongoCompat(uri: string): boolean {
  return uri.includes('firestore.goog') || uri.includes('loadBalanced=true')
}

function firestoreConnectOptions(): ConnectOptions {
  return {
    // Keep pools small on serverless; Firestore closes idle sockets aggressively.
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 15_000,
    serverSelectionTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    heartbeatFrequencyMS: 10_000,
    retryWrites: false,
  }
}

export function getMongooseAdapterArgs(url: string): MongooseAdapterArgs {
  if (!usesFirestoreMongoCompat(url)) {
    return { url }
  }

  return {
    url,
    ...compatibilityOptions.firestore,
    connectOptions: firestoreConnectOptions(),
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isTransientMongoNetworkErrorMessage(message: string): boolean {
  return (
    /MongoNetworkError/i.test(message) ||
    (message.includes('connection') && message.includes('closed')) ||
    /cannot connect to MongoDB/i.test(message)
  )
}

export function isTransientMongoNetworkError(error: unknown): boolean {
  if (error instanceof Error) {
    if (error.name === 'MongoNetworkError' || isTransientMongoNetworkErrorMessage(error.message)) {
      return true
    }
  }

  if (error && typeof error === 'object' && 'cause' in error) {
    return isTransientMongoNetworkError((error as { cause: unknown }).cause)
  }

  return false
}

export async function ensurePayloadDbReady(payload: Payload): Promise<void> {
  const db = payload.db
  if (!('connection' in db) || !db.connection) {
    return
  }

  const { connection } = db

  if (connection.readyState !== 1) {
    if (typeof db.connect === 'function') {
      await db.connect({ hotReload: true })
    }
    return
  }

  if (!usesFirestoreMongoCompat(env.MONGODB_URI)) {
    return
  }

  try {
    await connection.db?.admin().command({ ping: 1 })
  } catch {
    if (typeof db.connect === 'function') {
      await db.connect({ hotReload: true })
    }
  }
}

export async function withMongoRetry<T>(
  fn: () => Promise<T>,
  reconnect?: () => Promise<void>,
): Promise<T> {
  let lastError: unknown

  for (let attempt = 0; attempt < MONGO_NETWORK_RETRY_ATTEMPTS; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      if (
        !isTransientMongoNetworkError(error) ||
        attempt >= MONGO_NETWORK_RETRY_ATTEMPTS - 1
      ) {
        throw error
      }

      if (reconnect) {
        try {
          await reconnect()
        } catch (reconnectError) {
          lastError = reconnectError
        }
      }

      await sleep(100 * (attempt + 1))
    }
  }

  throw lastError
}

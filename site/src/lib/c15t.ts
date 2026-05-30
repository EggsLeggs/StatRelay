import { c15tInstance } from '@c15t/backend'
import { mongoAdapter } from '@c15t/backend/db/adapters/mongo'
import { MongoClient } from 'mongodb'

import { env } from '@/env'
import { parseC15tTrustedOrigins } from '@/lib/c15t-trusted-origins'

type C15tInstance = ReturnType<typeof c15tInstance>
type C15tDb = C15tInstance['$context']['db']

const FIRESTORE_TXN_MAX_ATTEMPTS = 8

let client: MongoClient | null = null
let connectPromise: Promise<MongoClient> | null = null
let _c15t: C15tInstance | null = null

const patchedTransactionDbs = new WeakSet<C15tDb>()

function usesFirestoreMongoCompat(uri: string): boolean {
  return uri.includes('firestore.goog') || uri.includes('loadBalanced=true')
}

function isFirestoreTransactionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false
  return (
    error.message.includes('BSON element "cursor" is missing') ||
    error.message.includes('Transaction number') ||
    error.message.includes('cannot find inserted coument')
  )
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function createC15tInstance(mongoClient: MongoClient): C15tInstance {
  const instance = c15tInstance({
    appName: 'statrelay',
    basePath: '/api/c15t',
    tablePrefix: 'c15t_',
    trustedOrigins: parseC15tTrustedOrigins(process.env.C15T_TRUSTED_ORIGINS, env.SITE_URL),
    adapter: mongoAdapter({ client: mongoClient }),
  })
  patchFirestoreMongoTransactions(instance.$context.db)
  return instance
}

/**
 * Firestore's MongoDB-compatible endpoint is flaky with fumadb's session reuse on a
 * shared MongoClient. Warm up each transaction with a read and retry transient
 * cursor / txnNumber errors before surfacing a 500 from POST /subjects.
 */
function patchFirestoreMongoTransactions(db: C15tDb): void {
  if (!usesFirestoreMongoCompat(env.MONGODB_URI) || patchedTransactionDbs.has(db)) {
    return
  }
  patchedTransactionDbs.add(db)

  const runTransaction = db.transaction.bind(db)
  db.transaction = (fn) => {
    async function attempt(tryIndex: number): Promise<Awaited<ReturnType<typeof fn>>> {
      try {
        return await runTransaction(async (tx) => {
          await tx.count('subject', {})
          return fn(tx)
        })
      } catch (error) {
        if (
          !isFirestoreTransactionError(error) ||
          tryIndex >= FIRESTORE_TXN_MAX_ATTEMPTS - 1
        ) {
          throw error
        }
        await sleep(25 * (tryIndex + 1))
        return attempt(tryIndex + 1)
      }
    }
    return attempt(0)
  }
}

function getMongoClient(): MongoClient {
  if (!client) {
    client = new MongoClient(env.MONGODB_URI)
  }
  return client
}

export async function ensureMongoConnected(): Promise<MongoClient> {
  const mongoClient = getMongoClient()
  connectPromise ??= mongoClient.connect().then(() => mongoClient)
  await connectPromise
  return mongoClient
}

export function getC15t(): C15tInstance {
  if (!_c15t) {
    _c15t = createC15tInstance(getMongoClient())
  }
  return _c15t
}

/**
 * Firestore poisons fumadb sessions when the MongoClient is reused across requests.
 * Use a short-lived client per c15t API call there; keep the shared client elsewhere.
 */
export async function handleC15tRequest(req: Request): Promise<Response> {
  if (!usesFirestoreMongoCompat(env.MONGODB_URI)) {
    await ensureMongoConnected()
    return getC15t().handler(req)
  }

  const ephemeralClient = new MongoClient(env.MONGODB_URI)
  await ephemeralClient.connect()
  try {
    return await createC15tInstance(ephemeralClient).handler(req)
  } finally {
    await ephemeralClient.close()
  }
}

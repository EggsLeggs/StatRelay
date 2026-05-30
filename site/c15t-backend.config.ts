import { defineConfig } from '@c15t/backend'
import { mongoAdapter } from '@c15t/backend/db/adapters/mongo'
import { MongoClient } from 'mongodb'

import { parseC15tTrustedOrigins } from './src/lib/c15t-trusted-origins'

const databaseUrl = process.env.MONGODB_URI
if (!databaseUrl) {
  throw new Error('MONGODB_URI is not set')
}

const client = new MongoClient(databaseUrl)

const trustedOrigins = parseC15tTrustedOrigins(
  process.env.C15T_TRUSTED_ORIGINS,
  process.env.SITE_URL ?? 'http://localhost:3000',
)

export default defineConfig({
  adapter: mongoAdapter({ client }),
  tablePrefix: 'c15t_',
  trustedOrigins,
})

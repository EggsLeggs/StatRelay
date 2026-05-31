import { defineConfig } from '@c15t/backend'
import { mongoAdapter } from '@c15t/backend/db/adapters/mongo'
import { MongoClient } from 'mongodb'

import { env } from './src/env'
import { parseC15tTrustedOrigins } from './src/lib/c15t-trusted-origins'

const client = new MongoClient(env.MONGODB_URI)

const trustedOrigins = parseC15tTrustedOrigins(env.C15T_TRUSTED_ORIGINS, env.SITE_URL)

export default defineConfig({
  adapter: mongoAdapter({ client }),
  tablePrefix: 'c15t_',
  trustedOrigins,
})

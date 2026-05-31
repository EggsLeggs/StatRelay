// storage-adapter-import-placeholder
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from '@/payload/collections/Users'
import { Media } from '@/payload/collections/Media'
import { SupportedConnections } from '@/payload/collections/SupportedConnections'
import { ConnectionRequests } from '@/payload/collections/ConnectionRequests'
import { discordOAuth } from '@/payload/plugins/oauth/discord'
import { stripeBillingPlugin } from '@/payload/plugins/stripe-billing'
import { env } from '@/env'
import { Bots } from '@/payload/collections/Bots'
import { BotConnections } from '@/payload/collections/BotConnections'
import { RelayLogs } from '@/payload/collections/RelayLogs'
import { relayConnectionTaskHandler } from '@/lib/relay-connection-job'
import { ensureBotIndexes } from '@/lib/ensure-bot-indexes'
import { DocsGlobal } from '@/payload/globals/Docs'
import { TermsGlobal } from '@/payload/globals/Terms'
import { PrivacyPolicyGlobal } from '@/payload/globals/PrivacyPolicy'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  onInit: async () => {
    await ensureBotIndexes()
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      afterLogin: ['src/payload/components/discord-oauth-login-button#DiscordOAuthLoginButton'],
    },
  },
  collections: [Users, Media, SupportedConnections, ConnectionRequests, Bots, BotConnections, RelayLogs],
  globals: [DocsGlobal, TermsGlobal, PrivacyPolicyGlobal],
  editor: lexicalEditor(),
  secret: serverEnv.PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: serverEnv.MONGODB_URI,
  }),
  sharp,
  jobs: {
    // Serverless: run via /api/cron/relay-jobs (Vercel cron). CF: same URL from external scheduler.
    tasks: [
      {
        slug: 'relayConnection',
        retries: 2,
        inputSchema: [
          { name: 'relayLogId', type: 'text', required: true },
          { name: 'connectionId', type: 'text', required: true },
        ],
        handler: relayConnectionTaskHandler,
      },
    ],
  },
  plugins: [
    discordOAuth,
    stripeBillingPlugin,
  ],
  onInit: async (payload) => {
    if (typeof window === 'undefined') {
      await loadSecrets()
      console.info('🔐 ⤳ ✅ Secrets loaded during Payload initialization')
    }
    payload.logger.info('Payload initialized successfully! 🚀')
  },
})

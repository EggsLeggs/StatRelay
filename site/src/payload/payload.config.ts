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
import { serverEnv } from '@/env.server'
import { Bots } from '@/payload/collections/Bots'
import { stripe } from './plugins/stripe'
import { StripeConfig } from './globals/stripe'
import { gcsStorage } from '@payloadcms/storage-gcs'
import { loadSecrets } from '@/lib/secretManager'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      afterLogin: ['src/payload/components/discord-oauth-login-button#DiscordOAuthLoginButton'],
    },
  },
  collections: [Users, Media, SupportedConnections, ConnectionRequests, Bots],
  globals: [StripeConfig],
  editor: lexicalEditor(),
  secret: serverEnv.PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: serverEnv.MONGODB_URI,
  }),
  sharp,
  plugins: [
    discordOAuth,
    stripe,
    ...(serverEnv.GCP_PAYLOAD_STORAGE_BUCKET
      ? [
          gcsStorage({
            collections: {
              media: true,
            },
            bucket: serverEnv.GCP_PAYLOAD_STORAGE_BUCKET,
            options: {
              projectId: serverEnv.GCP_PROJECT_ID,
            },
          }),
        ]
      : []),
  ],
  onInit: async (payload) => {
    if (typeof window === 'undefined') {
      await loadSecrets()
      console.info('🔐 ⤳ ✅ Secrets loaded during Payload initialization')
    }
    payload.logger.info('Payload initialized successfully! 🚀')
  },
})

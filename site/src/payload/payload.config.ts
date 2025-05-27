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
import { env } from '@/env'
import { Bots } from '@/payload/collections/Bots'
import { stripe } from './plugins/stripe'
import { StripeConfig } from './globals/stripe'
import { postStats } from './tasks/postStats'
import { gcsStorage } from '@payloadcms/storage-gcs'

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
  jobs: {
    tasks: [postStats],
    processingOrder: 'createdAt',
  },
  editor: lexicalEditor(),
  secret: env.PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: env.MONGODB_URI,
  }),
  sharp,
  plugins: [
    discordOAuth,
    stripe,
    ...(env.GOOGLE_CLOUD_STORAGE_BUCKET
      ? [
          gcsStorage({
            collections: {
              media: true,
            },
            bucket: env.GOOGLE_CLOUD_STORAGE_BUCKET,
            options: {
              projectId: env.GOOGLE_CLOUD_PROJECT_ID,
              credentials: env.GOOGLE_CLOUD_CREDENTIALS
                ? JSON.parse(env.GOOGLE_CLOUD_CREDENTIALS)
                : undefined,
            },
          }),
        ]
      : []),
  ],
})

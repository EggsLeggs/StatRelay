// storage-adapter-import-placeholder
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './app/(payload)/_collections/Users'
import { Media } from './app/(payload)/_collections/Media'
import { SupportedConnections } from './app/(payload)/_collections/SupportedConnections'
import { ConnectionRequests } from './app/(payload)/_collections/ConnectionRequests'
import { discordOAuth } from './app/(payload)/_lib/oauth/discord'
import { env } from './env'
import { Bots } from './app/(payload)/_collections/Bots'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      afterLogin: [
        'src/app/(payload)/_components/discord-oauth-login-button#DiscordOAuthLoginButton',
      ],
    },
  },
  collections: [Users, Media, SupportedConnections, ConnectionRequests, Bots],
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
    // storage-adapter-placeholder
    discordOAuth,
  ],
  cors: [env.NEXT_PUBLIC_URL],
})

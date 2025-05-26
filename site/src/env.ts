import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

export const env = createEnv({
  server: {
    MONGODB_URI: z.string().url(),
    PAYLOAD_SECRET: z.string(),
    PAYLOAD_ADMIN_DISCORD_ID: z.string(),
    DISCORD_CLIENT_ID: z.string(),
    DISCORD_CLIENT_SECRET: z.string(),
    SITE_URL: z.string().url(),
  },
  client: {},
  runtimeEnv: {
    MONGODB_URI: process.env.MONGODB_URI,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
    PAYLOAD_ADMIN_DISCORD_ID: process.env.PAYLOAD_ADMIN_DISCORD_ID,
    DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
    DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET,
    SITE_URL: process.env.SITE_URL ?? `https://${process.env.VERCEL_URL}`,
  },
})

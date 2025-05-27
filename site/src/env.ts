import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

export const env = createEnv({
  server: {
    GOOGLE_CLOUD_PROJECT_ID: z.string(),
    GOOGLE_CLOUD_STORAGE_BUCKET: z.string().optional(),
    GOOGLE_CLOUD_CREDENTIALS: z.string().optional(),
    GOOGLE_CLOUD_TASKS_QUEUE: z.string(),
    GOOGLE_CLOUD_TASKS_LOCATION: z.string(),
    GOOGLE_CLOUD_FUNCTION_URL: z.string().url(),
    MONGODB_URI: z.string().url(),
    PAYLOAD_SECRET: z.string(),
    PAYLOAD_ADMIN_DISCORD_ID: z.string(),
    DISCORD_CLIENT_ID: z.string(),
    DISCORD_CLIENT_SECRET: z.string(),
    SITE_URL: z.string().url(),
    STRIPE_SECRET_KEY: z.string(),
    STRIPE_WEBHOOKS_ENDPOINT_SECRET: z.string().optional(),
  },
  client: {
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string(),
  },
  runtimeEnv: {
    MONGODB_URI: process.env.MONGODB_URI,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
    PAYLOAD_ADMIN_DISCORD_ID: process.env.PAYLOAD_ADMIN_DISCORD_ID,
    DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
    DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    SITE_URL: process.env.SITE_URL ?? `https://${process.env.VERCEL_URL}`,
    STRIPE_WEBHOOKS_ENDPOINT_SECRET: process.env.STRIPE_WEBHOOKS_ENDPOINT_SECRET,
    GOOGLE_CLOUD_PROJECT_ID: process.env.GOOGLE_CLOUD_PROJECT_ID,
    GOOGLE_CLOUD_STORAGE_BUCKET: process.env.GOOGLE_CLOUD_STORAGE_BUCKET,
    GOOGLE_CLOUD_CREDENTIALS: process.env.GOOGLE_CLOUD_CREDENTIALS,
    GOOGLE_CLOUD_TASKS_QUEUE: process.env.GOOGLE_CLOUD_TASKS_QUEUE,
    GOOGLE_CLOUD_TASKS_LOCATION: process.env.GOOGLE_CLOUD_TASKS_LOCATION,
    GOOGLE_CLOUD_FUNCTION_URL: process.env.GOOGLE_CLOUD_FUNCTION_URL,
  },
})

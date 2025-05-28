import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'
import { runtimeSecrets } from './lib/secretManager'

// Helper function to get runtime value
const getRuntimeValue = (key: string): string | undefined =>
  runtimeSecrets.get(key) || process.env[key]

// Server-side environment variables
export const serverEnv = createEnv({
  server: {
    GCP_PROJECT_ID: z.string(),
    GCP_PAYLOAD_STORAGE_BUCKET: z.string().optional(),
    GCP_FUNCTION_SERVICE_ACCOUNT_EMAIL: z.string().optional(),
    GCP_POST_STATS_CLOUD_TASKS_QUEUE_NAME: z.string(),
    GCP_POST_STATS_CLOUD_TASKS_LOCATION: z.string(),
    GCP_POST_STATS_CLOUD_FUNCTION_URL: z.string().url(),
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
    // Non-secret environment variables
    GCP_PROJECT_ID: process.env.GCP_PROJECT_ID,
    GCP_PAYLOAD_STORAGE_BUCKET: process.env.GCP_PAYLOAD_STORAGE_BUCKET,
    GCP_FUNCTION_SERVICE_ACCOUNT_EMAIL: process.env.GCP_FUNCTION_SERVICE_ACCOUNT_EMAIL,
    GCP_POST_STATS_CLOUD_TASKS_QUEUE_NAME: process.env.GCP_POST_STATS_CLOUD_TASKS_QUEUE_NAME,
    GCP_POST_STATS_CLOUD_TASKS_LOCATION: process.env.GCP_POST_STATS_CLOUD_TASKS_LOCATION,
    GCP_POST_STATS_CLOUD_FUNCTION_URL: process.env.GCP_POST_STATS_CLOUD_FUNCTION_URL,
    SITE_URL: process.env.SITE_URL,
    PAYLOAD_ADMIN_DISCORD_ID: process.env.PAYLOAD_ADMIN_DISCORD_ID,
    DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,

    // Values that can come from Secret Manager or environment variables
    MONGODB_URI: getRuntimeValue('MONGODB_URI'),
    PAYLOAD_SECRET: getRuntimeValue('PAYLOAD_SECRET'),
    DISCORD_CLIENT_SECRET: getRuntimeValue('DISCORD_CLIENT_SECRET'),
    STRIPE_SECRET_KEY: getRuntimeValue('STRIPE_SECRET_KEY'),
    STRIPE_WEBHOOKS_ENDPOINT_SECRET: getRuntimeValue('STRIPE_WEBHOOKS_ENDPOINT_SECRET'),

    // Public environment variables
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  },
})

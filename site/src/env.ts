import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'
import { getSecret } from './lib/secretManager'

const runtimeSecrets = new Map<string, string>()

// FIXME: This seems to be running every time a page is loaded

// Load secrets at startup on the server side
async function loadSecrets(): Promise<void> {
  if (typeof window !== 'undefined') return // Skip on client-side

  try {
    const secretsToLoad = {
      MONGODB_URI: 'MONGODB_URI',
      PAYLOAD_SECRET: 'PAYLOAD_SECRET',
      DISCORD_CLIENT_SECRET: 'DISCORD_CLIENT_SECRET',
      STRIPE_SECRET_KEY: 'STRIPE_SECRET_KEY',
      STRIPE_WEBHOOKS_ENDPOINT_SECRET: 'STRIPE_WEBHOOKS_ENDPOINT_SECRET',
    }

    // Load all secrets in parallel
    const results = await Promise.allSettled(
      Object.entries(secretsToLoad).map(async ([key, secretName]) => {
        if (process.env.USE_GCP_SECRET_MANAGER !== 'true') {
          console.info(`🔐 ⤳ ℹ️ Using env variable for ${secretName} instead of GCP Secret Manager`)
          return { key, value: process.env[secretName] }
        }
        try {
          const value = await getSecret(secretName)
          return { key, value }
        } catch (_error) {
          // error if the secret is not found or cannot be accessed
          console.error(`🔐 ⤳ ❌ Failed to load secret ${secretName} from Secret Manager`)
          throw new Error(`Failed to load secret ${secretName}`)
        }
      }),
    )

    // Store successful results
    results.forEach((result) => {
      if (result.status === 'fulfilled' && result.value.value) {
        runtimeSecrets.set(result.value.key, result.value.value)
      }
    })
  } catch (_error) {
    console.error('🔐 ⤳ ❌ Error loading secrets from Secret Manager or environment variables')
  }
}

// Initialize secrets loading
if (typeof window === 'undefined') {
  loadSecrets().catch(console.error)
}

// Helper function to get runtime value
const getRuntimeValue = (key: string): string | undefined =>
  runtimeSecrets.get(key) || process.env[key]

export const env = createEnv({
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

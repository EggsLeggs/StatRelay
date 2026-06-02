import { createEnv } from '@t3-oss/env-nextjs'
import { z } from 'zod'

export const env = createEnv({
  server: {
    MONGODB_URI: z.string().url(),
    PAYLOAD_SECRET: z.string(),
    DISCORD_CLIENT_ID: z.string(),
    DISCORD_CLIENT_SECRET: z.string(),
    SITE_URL: z.string().url(),
    PAYLOAD_ADMIN_DISCORD_IDS: z.string().optional(),
    C15T_TRUSTED_ORIGINS: z.string().optional(),
    STRIPE_SECRET_KEY: z.string().min(1),
    STRIPE_WEBHOOKS_ENDPOINT_SECRET: z.string().min(1),
    STRIPE_PRICE_ID_PRO: z.string().min(1),
    CRON_SECRET: z.string().min(32),
    BOT_TOKEN_PEPPER: z.string().min(32),
    GCS_BUCKET: z.string().min(1).optional(),
    GCS_PROJECT_ID: z.string().min(1).optional(),
    GCS_CREDENTIALS: z.string().optional(),
    GCP_PROJECT_NUMBER: z.string().min(1).optional(),
    GCP_SERVICE_ACCOUNT_EMAIL: z.string().email().optional(),
    GCP_WORKLOAD_IDENTITY_POOL_ID: z.string().min(1).optional(),
    GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: z.string().min(1).optional(),
  },
  client: {
    NEXT_PUBLIC_CONSENT_OVERRIDE_COUNTRY: z.string().optional(),
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().min(1),
    /** Set when using GCS for media so the UI can append the object prefix to Payload media URLs. */
    NEXT_PUBLIC_GCS_BUCKET: z.string().min(1).optional(),
  },
  runtimeEnv: {
    MONGODB_URI: process.env.MONGODB_URI,
    PAYLOAD_SECRET: process.env.PAYLOAD_SECRET,
    DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
    DISCORD_CLIENT_SECRET: process.env.DISCORD_CLIENT_SECRET,
    SITE_URL: process.env.SITE_URL ?? `https://${process.env.VERCEL_URL}`,
    PAYLOAD_ADMIN_DISCORD_IDS: process.env.PAYLOAD_ADMIN_DISCORD_IDS,
    C15T_TRUSTED_ORIGINS: process.env.C15T_TRUSTED_ORIGINS,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOKS_ENDPOINT_SECRET: process.env.STRIPE_WEBHOOKS_ENDPOINT_SECRET,
    STRIPE_PRICE_ID_PRO: process.env.STRIPE_PRICE_ID_PRO,
    CRON_SECRET: process.env.CRON_SECRET,
    BOT_TOKEN_PEPPER: process.env.BOT_TOKEN_PEPPER,
    GCS_BUCKET: process.env.GCS_BUCKET ?? process.env.GCP_PAYLOAD_STORAGE_BUCKET,
    GCS_PROJECT_ID: process.env.GCS_PROJECT_ID ?? process.env.GCP_PROJECT_ID,
    GCS_CREDENTIALS: process.env.GCS_CREDENTIALS,
    GCP_PROJECT_NUMBER: process.env.GCP_PROJECT_NUMBER,
    GCP_SERVICE_ACCOUNT_EMAIL: process.env.GCP_SERVICE_ACCOUNT_EMAIL,
    GCP_WORKLOAD_IDENTITY_POOL_ID:
      process.env.GCP_WORKLOAD_IDENTITY_POOL_ID ?? 'vercel-amorys-projects',
    GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID:
      process.env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID ?? 'vercel',
    NEXT_PUBLIC_CONSENT_OVERRIDE_COUNTRY: process.env.NEXT_PUBLIC_CONSENT_OVERRIDE_COUNTRY,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_GCS_BUCKET:
      process.env.NEXT_PUBLIC_GCS_BUCKET ??
      process.env.GCS_BUCKET ??
      process.env.GCP_PAYLOAD_STORAGE_BUCKET,
  },
})

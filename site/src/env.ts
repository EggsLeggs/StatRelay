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
  },
  client: {
    NEXT_PUBLIC_CONSENT_OVERRIDE_COUNTRY: z.string().optional(),
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().min(1),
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
    NEXT_PUBLIC_CONSENT_OVERRIDE_COUNTRY: process.env.NEXT_PUBLIC_CONSENT_OVERRIDE_COUNTRY,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  },
})

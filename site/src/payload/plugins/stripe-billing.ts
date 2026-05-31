import { stripePlugin } from '@payloadcms/plugin-stripe'

import { env } from '@/env'
import { createStripeWebhookHandlers } from '@/lib/stripe-webhooks'

export const stripeBillingPlugin = stripePlugin({
  stripeSecretKey: env.STRIPE_SECRET_KEY,
  stripeWebhooksEndpointSecret: env.STRIPE_WEBHOOKS_ENDPOINT_SECRET,
  logs: process.env.NODE_ENV === 'development',
  webhooks: createStripeWebhookHandlers(),
})

'use server'

import { headers as getHeaders } from 'next/headers.js'

import { env } from '@/env'
import { getPayloadUser, getReadyPayload } from '@/lib/payload'
import { resolveStripeCustomerId } from '@/lib/stripe-customer'
import { getStripeClient } from '@/lib/stripe-client'

export async function fetchClientSecret() {
  const headers = await getHeaders()
  const origin = headers.get('origin') ?? env.SITE_URL
  const user = await getPayloadUser(headers)

  if (!user) {
    throw new Error('User not authenticated')
  }

  const stripe = getStripeClient()
  const payload = await getReadyPayload()
  const stripeCustomerId = await resolveStripeCustomerId(stripe, payload, user)

  const session = await stripe.checkout.sessions.create({
    ui_mode: 'embedded',
    line_items: [
      {
        price: env.STRIPE_PRICE_ID_PRO,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    return_url: `${origin}/dashboard/billing/{CHECKOUT_SESSION_ID}`,
    automatic_tax: { enabled: true },
    customer_update: {
      address: 'auto',
    },
    allow_promotion_codes: true,
    client_reference_id: user.id,
    customer: stripeCustomerId,
    metadata: {
      payloadUserId: user.id,
    },
    subscription_data: {
      metadata: {
        payloadUserId: user.id,
      },
    },
  } as unknown as Parameters<typeof stripe.checkout.sessions.create>[0])

  const clientSecret = (session as { client_secret?: string | null }).client_secret

  if (!clientSecret) {
    throw new Error('Stripe session did not return a client_secret')
  }

  return clientSecret
}

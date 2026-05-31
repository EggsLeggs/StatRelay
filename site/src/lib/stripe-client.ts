import Stripe from 'stripe'

import { env } from '@/env'

let stripeClient: Stripe | null = null

export function getStripeClient(): Stripe {
  if (!stripeClient) {
    stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: '2022-08-01',
    })
  }

  return stripeClient
}

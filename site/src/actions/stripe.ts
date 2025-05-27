'use server'

import { headers as getHeaders } from 'next/headers.js'

import { stripe } from '@/lib/stripe'
import { getPayload } from 'payload'
import config from '@payload-config'

export async function fetchClientSecret() {
  const headers = await getHeaders()
  const payload = await getPayload({ config })

  const origin = headers.get('origin')
  const { user } = await payload.auth({ headers })

  if (!user) {
    throw new Error('User not authenticated')
  }

  if (!user.stripeID) {
    throw new Error('User does not have a Stripe ID')
  }

  // Create Checkout Sessions from body params.
  const session = await stripe.checkout.sessions.create({
    ui_mode: 'embedded',
    line_items: [
      {
        price: 'price_1RT5MkI37DJmitmP6e82PkBS', // TODO make this a global thing in payload
        // TODO Also make cancellation options link a global thing: https://billing.stripe.com/p/login/test_14A5kD5fff5gexl8uf77O00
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
    customer: user.stripeID,
  })

  if (!session.client_secret) {
    throw new Error('Stripe session did not return a client_secret')
  }

  return session.client_secret
}

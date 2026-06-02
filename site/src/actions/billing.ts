'use server'

import { isRedirectError } from 'next/dist/client/components/redirect-error'
import { redirect } from 'next/navigation'

import { env } from '@/env'
import { withAuthenticatedPayload } from '@/lib/payload-auth'
import { resolveStripeCustomerId } from '@/lib/stripe-customer'
import { getStripeClient } from '@/lib/stripe-client'

type ActionResult = {
  error: string | null
  url?: string
}

export async function createCheckoutSession(): Promise<ActionResult> {
  try {
    await withAuthenticatedPayload(async ({ payload, user }) => {
      const stripe = getStripeClient()
      const stripeCustomerId = await resolveStripeCustomerId(stripe, payload, user)

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer: stripeCustomerId,
        allow_promotion_codes: true,
        line_items: [
          {
            price: env.STRIPE_PRICE_ID_PRO,
            quantity: 1,
          },
        ],
        success_url: `${env.SITE_URL}/dashboard/billing?success=1`,
        cancel_url: `${env.SITE_URL}/dashboard/billing?canceled=1`,
        metadata: {
          payloadUserId: user.id,
        },
        subscription_data: {
          metadata: {
            payloadUserId: user.id,
          },
        },
      })

      if (!session.url) {
        throw new Error('Failed to create checkout session.')
      }

      redirect(session.url)
    })

    return { error: 'Failed to create checkout session.' }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error
    }

    return {
      error: error instanceof Error ? error.message : 'Failed to start checkout.',
    }
  }
}

export async function createCustomerPortalSession(): Promise<ActionResult> {
  try {
    await withAuthenticatedPayload(async ({ payload, user }) => {
      const stripe = getStripeClient()
      const stripeCustomerId = await resolveStripeCustomerId(stripe, payload, user)

      const session = await stripe.billingPortal.sessions.create({
        customer: stripeCustomerId,
        return_url: `${env.SITE_URL}/dashboard/billing`,
      })

      redirect(session.url)
    })

    return { error: 'Failed to open billing portal.' }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error
    }

    return {
      error: error instanceof Error ? error.message : 'Failed to open billing portal.',
    }
  }
}

import type Stripe from 'stripe'

import type { User } from '@/payload/payload-types'

type Payload = Awaited<
  ReturnType<typeof import('payload').getPayload>
>

export function isStaleStripeCustomerError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false
  }

  const stripeError = error as Stripe.errors.StripeError
  return stripeError.type === 'StripeInvalidRequestError' && stripeError.code === 'resource_missing'
}

export async function resolveStripeCustomerId(
  stripe: Stripe,
  payload: Payload,
  user: User,
): Promise<string> {
  const existingCustomerId = user.billing?.stripeCustomerId

  if (existingCustomerId) {
    try {
      await stripe.customers.retrieve(existingCustomerId)
      return existingCustomerId
    } catch (error) {
      if (!isStaleStripeCustomerError(error)) {
        throw error
      }
    }
  }

  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name ?? undefined,
    metadata: {
      payloadUserId: user.id,
    },
  })

  await payload.update({
    collection: 'users',
    id: user.id,
    data: {
      billing: {
        stripeCustomerId: customer.id,
        stripeSubscriptionId: null,
        subscriptionStatus: 'none',
        subscriptionPeriodEnd: null,
      },
    },
    overrideAccess: true,
  })

  return customer.id
}

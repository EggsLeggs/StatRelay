import type { Payload } from 'payload'

import { finalizeSubscriptionEnded, handleSubscriptionUpdated } from '@/lib/stripe-webhooks'
import { getStripeClient } from '@/lib/stripe-client'
import { isStaleStripeCustomerError } from '@/lib/stripe-customer'
import type { User } from '@/payload/payload-types'

function userHadPaidSubscription(user: User): boolean {
  const status = user.billing?.subscriptionStatus
  return status === 'active' || status === 'trialing'
}

export async function syncBillingFromStripe(payload: Payload, user: User): Promise<User> {
  const stripeCustomerId = user.billing?.stripeCustomerId
  if (!stripeCustomerId) {
    return user
  }

  const stripe = getStripeClient()

  try {
    await stripe.customers.retrieve(stripeCustomerId)
  } catch (error) {
    if (!isStaleStripeCustomerError(error)) {
      payload.logger.error({ err: error, msg: 'Failed to retrieve Stripe customer during billing sync' })
    }
    return user
  }

  const { data: subscriptions } = await stripe.subscriptions.list({
    customer: stripeCustomerId,
    status: 'all',
    limit: 10,
  })

  const paidSubscription = subscriptions.find(
    (sub) => sub.status === 'active' || sub.status === 'trialing',
  )

  if (paidSubscription) {
    await handleSubscriptionUpdated(payload, paidSubscription)
    return payload.findByID({
      collection: 'users',
      id: user.id,
      depth: 0,
      overrideAccess: true,
    }) as Promise<User>
  }

  const latestSubscription = subscriptions[0]

  if (latestSubscription) {
    await handleSubscriptionUpdated(payload, latestSubscription)
  } else if (userHadPaidSubscription(user)) {
    await finalizeSubscriptionEnded(payload, user.id)
  }

  return payload.findByID({
    collection: 'users',
    id: user.id,
    depth: 0,
    overrideAccess: true,
  }) as Promise<User>
}

import type { CollectionBeforeChangeHook } from 'payload'

import { getStripeClient } from '@/lib/stripe-client'
import type { User } from '@/payload/payload-types'

export const handleBanFlag: CollectionBeforeChangeHook<User> = async ({
  req,
  operation,
  data,
}) => {
  if (operation !== 'update' || !Array.isArray(data.flags) || !data.id) {
    return data
  }

  const oldUser = (await req.payload.findByID({
    collection: 'users',
    id: data.id,
    depth: 0,
    overrideAccess: true,
  })) as User

  const oldFlags = oldUser.flags ?? []
  const newFlags = data.flags ?? []

  if (oldFlags.includes('banned') || !newFlags.includes('banned')) {
    return data
  }

  const subscriptionId = oldUser.billing?.stripeSubscriptionId
  if (!subscriptionId) {
    return data
  }

  try {
    const stripe = getStripeClient()
    await stripe.subscriptions.cancel(subscriptionId)
    data.billing = {
      ...oldUser.billing,
      ...data.billing,
      stripeSubscriptionId: null,
      subscriptionStatus: 'canceled',
      subscriptionCancelAtPeriodEnd: false,
      subscriptionPeriodEnd: new Date().toISOString(),
    }
  } catch (err) {
    req.payload.logger.error(`Failed to cancel subscription: ${err}`)
  }

  return data
}

import type { Payload } from 'payload'
import type Stripe from 'stripe'

import type { SubscriptionStatus } from '@/lib/billing'
import { enforceFreePlanActiveBotLimit } from '@/lib/enforce-free-plan-bots'

type BillingUpdate = {
  stripeCustomerId?: string
  stripeSubscriptionId?: string | null
  subscriptionStatus?: SubscriptionStatus
  subscriptionPeriodEnd?: string | null
  subscriptionCancelAtPeriodEnd?: boolean
}

function mapStripeSubscriptionStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  switch (status) {
    case 'active':
      return 'active'
    case 'trialing':
      return 'trialing'
    case 'past_due':
      return 'past_due'
    case 'canceled':
      return 'canceled'
    case 'incomplete':
    case 'incomplete_expired':
      return 'incomplete'
    default:
      return 'none'
  }
}

async function findUserByPayloadId(payload: Payload, userId: string) {
  try {
    return await payload.findByID({
      collection: 'users',
      id: userId,
      depth: 0,
      overrideAccess: true,
    })
  } catch {
    return null
  }
}

async function findUserByStripeCustomerId(payload: Payload, stripeCustomerId: string) {
  const result = await payload.find({
    collection: 'users',
    where: {
      'billing.stripeCustomerId': { equals: stripeCustomerId },
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  return result.docs[0] ?? null
}

async function resolveUser(
  payload: Payload,
  options: {
    payloadUserId?: string | null
    stripeCustomerId?: string | null
  },
) {
  if (options.payloadUserId) {
    const user = await findUserByPayloadId(payload, options.payloadUserId)
    if (user) {
      return user
    }
  }

  if (options.stripeCustomerId) {
    return findUserByStripeCustomerId(payload, options.stripeCustomerId)
  }

  return null
}

async function updateUserBilling(payload: Payload, userId: string, billing: BillingUpdate) {
  const $set: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  }

  for (const [key, value] of Object.entries(billing)) {
    if (value !== undefined) {
      $set[`billing.${key}`] = value
    }
  }

  if (Object.keys($set).length === 1) {
    return
  }

  await payload.db.collections.users.updateOne({ _id: userId }, { $set })
}

function getSubscriptionItemPeriodEnd(subscription: Stripe.Subscription): number | null {
  for (const item of subscription.items?.data ?? []) {
    const periodEnd = (item as { current_period_end?: number }).current_period_end
    if (periodEnd) {
      return periodEnd
    }
  }

  return subscription.cancel_at ?? null
}

function subscriptionPeriodEnd(subscription: Stripe.Subscription): string | null {
  const periodEnd = getSubscriptionItemPeriodEnd(subscription)

  if (!periodEnd) {
    return null
  }

  return new Date(periodEnd * 1000).toISOString()
}

function subscriptionBillingFromStripe(subscription: Stripe.Subscription): BillingUpdate {
  return {
    stripeSubscriptionId: subscription.id,
    subscriptionStatus: mapStripeSubscriptionStatus(subscription.status),
    subscriptionPeriodEnd: subscriptionPeriodEnd(subscription),
    subscriptionCancelAtPeriodEnd: subscription.cancel_at_period_end === true,
  }
}

function isPaidStripeSubscription(subscription: Stripe.Subscription): boolean {
  return subscription.status === 'active' || subscription.status === 'trialing'
}

export async function finalizeSubscriptionEnded(payload: Payload, userId: string) {
  await updateUserBilling(payload, userId, {
    stripeSubscriptionId: null,
    subscriptionStatus: 'none',
    subscriptionPeriodEnd: null,
    subscriptionCancelAtPeriodEnd: false,
  })

  const deactivated = await enforceFreePlanActiveBotLimit(payload, userId)

  if (deactivated > 0) {
    payload.logger.info(
      `Deactivated ${deactivated} bot(s) for user ${userId} after subscription ended.`,
    )
  }
}

export async function handleCheckoutSessionCompleted(
  payload: Payload,
  session: Stripe.Checkout.Session,
  stripe?: Stripe,
) {
  const payloadUserId = session.metadata?.payloadUserId
  const stripeCustomerId =
    typeof session.customer === 'string' ? session.customer : session.customer?.id

  const user = await resolveUser(payload, {
    payloadUserId,
    stripeCustomerId,
  })

  if (!user) {
    payload.logger.warn({
      msg: 'Stripe checkout.session.completed: no matching Payload user',
      payloadUserId,
      stripeCustomerId,
    })
    return
  }

  const subscriptionId =
    typeof session.subscription === 'string' ? session.subscription : session.subscription?.id

  if (subscriptionId && stripe) {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId)
    await handleSubscriptionUpdated(payload, subscription)
    return
  }

  await updateUserBilling(payload, user.id, {
    stripeCustomerId: stripeCustomerId ?? user.billing?.stripeCustomerId ?? undefined,
    stripeSubscriptionId: subscriptionId ?? null,
    subscriptionStatus: subscriptionId ? 'active' : user.billing?.subscriptionStatus ?? 'none',
  })
}

export async function handleSubscriptionUpdated(
  payload: Payload,
  subscription: Stripe.Subscription,
) {
  const payloadUserId = subscription.metadata?.payloadUserId
  const stripeCustomerId =
    typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id

  const user = await resolveUser(payload, {
    payloadUserId,
    stripeCustomerId,
  })

  if (!user) {
    return
  }

  if (subscription.status === 'canceled' || subscription.status === 'incomplete_expired') {
    await finalizeSubscriptionEnded(payload, user.id)
    return
  }

  await updateUserBilling(payload, user.id, {
    stripeCustomerId: stripeCustomerId ?? user.billing?.stripeCustomerId ?? undefined,
    ...subscriptionBillingFromStripe(subscription),
  })

  if (!isPaidStripeSubscription(subscription)) {
    await enforceFreePlanActiveBotLimit(payload, user.id)
  }
}

export async function handleSubscriptionDeleted(
  payload: Payload,
  subscription: Stripe.Subscription,
) {
  const payloadUserId = subscription.metadata?.payloadUserId
  const stripeCustomerId =
    typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id

  const user = await resolveUser(payload, {
    payloadUserId,
    stripeCustomerId,
  })

  if (!user) {
    return
  }

  await finalizeSubscriptionEnded(payload, user.id)
}

export async function handleInvoicePaymentFailed(payload: Payload, invoice: Stripe.Invoice) {
  const stripeCustomerId =
    typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id

  if (!stripeCustomerId) {
    return
  }

  const user = await findUserByStripeCustomerId(payload, stripeCustomerId)
  if (!user) {
    return
  }

  await updateUserBilling(payload, user.id, {
    subscriptionStatus: 'past_due',
  })

  await enforceFreePlanActiveBotLimit(payload, user.id)
}

export function createStripeWebhookHandlers() {
  return {
    'checkout.session.completed': async ({
      event,
      payload,
      stripe,
    }: {
      event: Stripe.Event
      payload: Payload
      stripe: Stripe
    }) => {
      try {
        await handleCheckoutSessionCompleted(
          payload,
          event.data.object as Stripe.Checkout.Session,
          stripe,
        )
      } catch (error) {
        payload.logger.error({ err: error, msg: 'Stripe webhook checkout.session.completed failed' })
        throw error
      }
    },
    'customer.subscription.updated': async ({ event, payload }: { event: Stripe.Event; payload: Payload }) => {
      try {
        await handleSubscriptionUpdated(payload, event.data.object as Stripe.Subscription)
      } catch (error) {
        payload.logger.error({ err: error, msg: 'Stripe webhook customer.subscription.updated failed' })
        throw error
      }
    },
    'customer.subscription.deleted': async ({ event, payload }: { event: Stripe.Event; payload: Payload }) => {
      try {
        await handleSubscriptionDeleted(payload, event.data.object as Stripe.Subscription)
      } catch (error) {
        payload.logger.error({ err: error, msg: 'Stripe webhook customer.subscription.deleted failed' })
        throw error
      }
    },
    'invoice.payment_failed': async ({ event, payload }: { event: Stripe.Event; payload: Payload }) => {
      try {
        await handleInvoicePaymentFailed(payload, event.data.object as Stripe.Invoice)
      } catch (error) {
        payload.logger.error({ err: error, msg: 'Stripe webhook invoice.payment_failed failed' })
        throw error
      }
    },
  }
}

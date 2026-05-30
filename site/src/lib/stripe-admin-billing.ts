import type { Payload } from 'payload'

import { getStripeClient } from '@/lib/stripe-client'
import { resolveStripeCustomerId } from '@/lib/stripe-customer'
import { syncBillingFromStripe } from '@/lib/stripe-sync'
import { finalizeSubscriptionEnded, handleSubscriptionUpdated } from '@/lib/stripe-webhooks'
import type { User } from '@/payload/payload-types'

export type CouponDuration = 'forever' | 'years'

export type GenerateUserCouponInput = {
  percentOff: number
  duration: CouponDuration
  years?: number
}

export type GenerateUserCouponResult = {
  couponId: string
  promotionCodeId: string
  code: string
}

function assertPercentOff(percentOff: number) {
  if (!Number.isFinite(percentOff) || percentOff < 1 || percentOff > 100) {
    throw new Error('Percent off must be between 1 and 100.')
  }
}

function assertCouponDuration(input: GenerateUserCouponInput) {
  if (input.duration === 'years') {
    if (!input.years || !Number.isInteger(input.years) || input.years < 1 || input.years > 10) {
      throw new Error('Years must be a whole number between 1 and 10.')
    }
  }
}

async function getUser(payload: Payload, userId: string): Promise<User> {
  return payload.findByID({
    collection: 'users',
    id: userId,
    depth: 0,
    overrideAccess: true,
  }) as Promise<User>
}

function promotionCodeForUser(userId: string, percentOff: number): string {
  const suffix = userId.replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase()
  const random = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `SR-${suffix}-${percentOff}-${random}`.slice(0, 40)
}

export async function cancelUserSubscription(
  payload: Payload,
  userId: string,
  options: { immediate?: boolean } = {},
): Promise<User> {
  const user = await getUser(payload, userId)
  const stripe = getStripeClient()
  const stripeCustomerId = user.billing?.stripeCustomerId

  if (!stripeCustomerId) {
    throw new Error('This user has no linked Stripe customer.')
  }

  let subscriptionId = user.billing?.stripeSubscriptionId ?? undefined

  if (!subscriptionId) {
    const { data: subscriptions } = await stripe.subscriptions.list({
      customer: stripeCustomerId,
      status: 'all',
      limit: 10,
    })

    const activeSubscription = subscriptions.find(
      (subscription) => subscription.status === 'active' || subscription.status === 'trialing',
    )

    subscriptionId = activeSubscription?.id ?? subscriptions[0]?.id
  }

  if (!subscriptionId) {
    throw new Error('This user has no Stripe subscription to cancel.')
  }

  if (options.immediate) {
    await stripe.subscriptions.cancel(subscriptionId)
    await finalizeSubscriptionEnded(payload, userId)
  } else {
    const subscription = await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    })
    await handleSubscriptionUpdated(payload, subscription)
  }

  return syncBillingFromStripe(payload, user)
}

export async function unlinkStripeCustomer(payload: Payload, userId: string): Promise<User> {
  const user = await getUser(payload, userId)
  const stripeCustomerId = user.billing?.stripeCustomerId

  if (!stripeCustomerId) {
    throw new Error('This user has no linked Stripe customer.')
  }

  const stripe = getStripeClient()
  const { data: subscriptions } = await stripe.subscriptions.list({
    customer: stripeCustomerId,
    status: 'all',
    limit: 10,
  })

  for (const subscription of subscriptions) {
    if (subscription.status === 'active' || subscription.status === 'trialing') {
      await stripe.subscriptions.cancel(subscription.id)
    }
  }

  await payload.update({
    collection: 'users',
    id: userId,
    data: {
      billing: {
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        subscriptionStatus: 'none',
        subscriptionPeriodEnd: null,
        subscriptionCancelAtPeriodEnd: false,
      },
    },
    overrideAccess: true,
  })

  await finalizeSubscriptionEnded(payload, userId)

  return getUser(payload, userId)
}

export async function generateUserCoupon(
  payload: Payload,
  userId: string,
  input: GenerateUserCouponInput,
): Promise<{ user: User; coupon: GenerateUserCouponResult }> {
  assertPercentOff(input.percentOff)
  assertCouponDuration(input)

  const user = await getUser(payload, userId)
  const stripe = getStripeClient()
  const stripeCustomerId = await resolveStripeCustomerId(stripe, payload, user)

  const coupon = await stripe.coupons.create({
    percent_off: input.percentOff,
    duration: input.duration === 'forever' ? 'forever' : 'repeating',
    duration_in_months: input.duration === 'years' ? input.years! * 12 : undefined,
    name: `Admin ${input.percentOff}% off for ${user.email ?? userId}`,
    metadata: {
      payloadUserId: userId,
      createdBy: 'payload-admin',
    },
  })

  const promotionCode = await stripe.promotionCodes.create({
    coupon: coupon.id,
    code: promotionCodeForUser(userId, input.percentOff),
    customer: stripeCustomerId,
    max_redemptions: 1,
    metadata: {
      payloadUserId: userId,
      createdBy: 'payload-admin',
    },
  })

  const updatedUser = await syncBillingFromStripe(payload, user)

  return {
    user: updatedUser,
    coupon: {
      couponId: coupon.id,
      promotionCodeId: promotionCode.id,
      code: promotionCode.code,
    },
  }
}

import { User } from '@/payload/payload-types'
import { StripeWebhookHandler } from 'node_modules/@payloadcms/plugin-stripe/dist/types'
import { Stripe } from 'stripe'

export const handleCheckoutSessionCompleted: StripeWebhookHandler<
  Stripe.CheckoutSessionCompletedEvent
> = async ({ event, stripe, req: { payload } }) => {
  const { customer, subscription, client_reference_id } = event.data.object

  if (!customer || !subscription || !client_reference_id) {
    console.error(
      '💳 ⤳ ❌ Missing customer, client_reference_id, or subscription in event data:',
      event.data.object,
    )
    return
  }

  try {
    const subscriptionId = typeof subscription === 'string' ? subscription : subscription.id
    const subscriptionData = await stripe.subscriptions.retrieve(subscriptionId)

    const status = subscriptionData.status === 'trialing' ? 'trial' : 'active'

    const user = await payload.update({
      collection: 'users',
      id: client_reference_id,
      data: {
        paymentStatus: status,
        membershipTier: 'member',
        stripeSubscriptionId: subscriptionId,
        subscriptionStartDate: new Date(subscriptionData.start_date * 1000).toISOString(),
        subscriptionEndDate: new Date(subscriptionData.current_period_end * 1000).toISOString(),
      },
    })

    console.log('💳 ⤳ ✅ User updated successfully:', user.id)
  } catch (error) {
    console.error('💳 ⤳ ❌ Error handling checkout.session.completed:', error)
    throw error
  }
}

export const handleSubscriptionUpdated: StripeWebhookHandler<
  Stripe.CustomerSubscriptionUpdatedEvent
> = async ({ event, req: { payload } }) => {
  const subscription = event.data.object
  const subscriptionId = subscription.id

  try {
    // Find user by stripe customer ID
    const result = await payload.find({
      collection: 'users',
      where: { stripeSubscriptionId: { equals: subscriptionId } },
      limit: 1,
    })
    const user = result?.docs?.[0]

    if (!user) {
      console.warn('💳 ⤳ ⚠️ No subscription with id found for subscription update:', subscriptionId)
      return
    }

    let paymentStatus: User['paymentStatus'] = 'inactive'
    switch (subscription.status) {
      case 'trialing':
        paymentStatus = 'trial'
        break
      case 'active':
        paymentStatus = 'active'
        break
      default:
        paymentStatus = 'inactive'
    }

    await payload.update({
      collection: 'users',
      id: user.id,
      data: {
        paymentStatus,
        subscriptionEndDate: new Date(subscription.current_period_end * 1000).toISOString(),
      },
    })

    console.log('💳 ⤳ ✅ Subscription updated for user:', user.id)
  } catch (error) {
    console.error('💳 ⤳ ❌ Error handling subscription.updated:', error)
    throw error
  }
}

export const handleSubscriptionDeleted: StripeWebhookHandler<
  Stripe.CustomerSubscriptionDeletedEvent
> = async ({ event, req: { payload } }) => {
  const subscription = event.data.object
  const stripeCustomerId = subscription.customer as string

  try {
    const result = await payload.find({
      collection: 'users',
      where: { stripeCustomerId: { equals: stripeCustomerId } },
      limit: 1,
    })
    const user = result?.docs?.[0]

    if (!user) {
      console.warn('💳 ⤳ ⚠️ No user found for subscription deletion:', stripeCustomerId)
      return
    }

    await payload.update({
      collection: 'users',
      id: user.id,
      data: {
        paymentStatus: 'inactive',
        membershipTier: 'free',
        subscriptionEndDate: new Date(subscription.ended_at! * 1000).toISOString(),
      },
    })

    console.log('💳 ⤳ ✅ Subscription canceled for user:', user.id)
  } catch (error) {
    console.error('💳 ⤳ ❌ Error handling subscription.deleted:', error)
    throw error
  }
}

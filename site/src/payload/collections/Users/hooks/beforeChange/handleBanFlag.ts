import { stripe } from '@/lib/stripe'
import { User } from '@/payload/payload-types'
import { CollectionBeforeChangeHook } from 'payload'

export const handleBanFlag: CollectionBeforeChangeHook<User> = async ({ req, operation, data }) => {
  if (operation === 'update' && Array.isArray(data.flags)) {
    if (!data.id) return data

    const oldUser = await req.payload.findByID({
      collection: 'users',
      id: data.id,
    })

    const oldFlags = oldUser.flags || []
    const newFlags = data.flags || []

    // Check if user is being banned
    if (!oldFlags.includes('banned') && newFlags.includes('banned')) {
      // Cancel their subscription if they have one
      if (oldUser?.stripeSubscriptionId) {
        try {
          await stripe.subscriptions.cancel(oldUser.stripeSubscriptionId)
          data.paymentStatus = 'inactive'
          data.stripeSubscriptionId = undefined
          data.subscriptionEndDate = new Date().toISOString()
        } catch (err) {
          req.payload.logger.error(`Failed to cancel subscription: ${err}`)
        }
      }
    }
  }
  return data
}

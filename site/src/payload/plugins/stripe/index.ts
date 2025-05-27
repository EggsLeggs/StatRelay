import { env } from '@/env'
import { stripePlugin } from '@payloadcms/plugin-stripe'
import {
  handleCheckoutSessionCompleted,
  handleSubscriptionDeleted,
  handleSubscriptionUpdated,
} from './webhooks'

export const stripe = stripePlugin({
  stripeSecretKey: env.STRIPE_SECRET_KEY,
  stripeWebhooksEndpointSecret: env.STRIPE_WEBHOOKS_ENDPOINT_SECRET,
  webhooks: {
    'checkout.session.completed': handleCheckoutSessionCompleted,
    'customer.subscription.updated': handleSubscriptionUpdated,
    'customer.subscription.deleted': handleSubscriptionDeleted,
  },
  sync: [
    {
      collection: 'users',
      stripeResourceType: 'customers',
      stripeResourceTypeSingular: 'customer',
      fields: [
        {
          fieldPath: 'email',
          stripeProperty: 'email',
        },
      ],
    },
  ],
})

import { serverEnv } from '@/env.server'
import { stripePlugin } from '@payloadcms/plugin-stripe'
import {
  handleCheckoutSessionCompleted,
  handleSubscriptionDeleted,
  handleSubscriptionUpdated,
} from './webhooks'

export const stripe = stripePlugin({
  stripeSecretKey: serverEnv.STRIPE_SECRET_KEY,
  stripeWebhooksEndpointSecret: serverEnv.STRIPE_WEBHOOKS_ENDPOINT_SECRET,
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

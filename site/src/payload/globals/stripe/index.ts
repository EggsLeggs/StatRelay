import { admin } from '@/payload/access/admin'
import { GlobalConfig } from 'payload'

export const StripeConfig: GlobalConfig = {
  slug: 'stripe',
  admin: {
    group: 'Admin Collections',
  },
  fields: [
    {
      name: 'stripeMembershipPriceId',
      type: 'text',
      required: true,
    },
  ],
  access: {
    read: admin,
    update: admin,
  },
}

import type { CollectionConfig } from 'payload'

import { admin } from '@/payload/access/admin'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: admin,
    create: admin,
    delete: admin,
    read: admin,
    update: admin,
  },
  admin: {
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
    group: 'User Collections',
  },
  auth: {
    disableLocalStrategy: true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'avatar',
      type: 'text',
    },
    {
      name: 'membershipTier',
      type: 'select',
      defaultValue: 'free',
      options: [
        {
          label: 'Free',
          value: 'free',
        },
        {
          label: 'Member',
          value: 'member',
        },
      ],
      admin: {
        position: 'sidebar',
        description: 'The membership tier of the user.',
      },
    },
    {
      name: 'paymentStatus',
      type: 'select',
      defaultValue: 'inactive',
      options: [
        {
          label: 'Inactive',
          value: 'inactive',
        },
        {
          label: 'Active',
          value: 'active',
        },
        {
          label: 'Trial',
          value: 'trial',
        },
      ],
      admin: {
        position: 'sidebar',
        description: 'The payment status of the user.',
      },
    },
    {
      name: 'stripeSubscriptionId',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'The Stripe Subscription ID associated with the user.',
        readOnly: true,
      },
    },
    {
      name: 'subscriptionStartDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        description: "The date when the user's subscription started.",
        date: {
          pickerAppearance: 'dayAndTime',
        },
        readOnly: true,
      },
    },
    {
      name: 'subscriptionEndDate',
      type: 'date',
      admin: {
        position: 'sidebar',
        description: "The date when the user's subscription ends.",
        date: {
          pickerAppearance: 'dayAndTime',
        },
        readOnly: true,
      },
    },
  ],
  timestamps: true,
}

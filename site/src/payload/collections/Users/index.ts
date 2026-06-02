import type { CollectionConfig } from 'payload'

import { env } from '@/env'
import { canAccessAdminPanel } from '@/payload/access/isAdmin'
import { isSelfOrAdmin } from '@/payload/access/isSelfOrAdmin'
import canAccessOwnBilling from './access/field/canAccessOwnBilling'
import { canReadOwnMaxBots, canUpdateMaxBots } from './access/field/canAccessMaxBots'
import canAccessOwnPreferences from './access/field/canAccessOwnPreferences'
import {
  cancelUserSubscriptionEndpoint,
  generateUserCouponEndpoint,
  unlinkStripeCustomerEndpoint,
} from './endpoints/billing-admin'
import { revokeDiscordTokensOnLogout } from './hooks/revokeDiscordTokensOnLogout'
import { handleBanFlag } from './hooks/beforeChange/handleBanFlag'
import { checkBanStatus } from './hooks/afterLogin/checkBanStatus'

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    admin: ({ req: { user } }) => canAccessAdminPanel(user),
    create: () => false,
    delete: isSelfOrAdmin,
    read: isSelfOrAdmin,
    update: isSelfOrAdmin,
  },
  admin: {
    defaultColumns: ['name', 'email', 'maxBots', 'flags'],
    useAsTitle: 'name',
    group: 'User Collections',
  },
  auth: {
    disableLocalStrategy: true,
    cookies: {
      secure: env.SITE_URL.startsWith('https://'),
      sameSite: 'Lax',
    },
  },
  hooks: {
    beforeChange: [handleBanFlag],
    afterLogin: [checkBanStatus],
    afterLogout: [revokeDiscordTokensOnLogout],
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
      name: 'preferences',
      type: 'group',
      access: {
        read: canAccessOwnPreferences,
        update: canAccessOwnPreferences,
      },
      fields: [
        {
          name: 'theme',
          type: 'select',
          defaultValue: 'system',
          options: [
            { label: 'System', value: 'system' },
            { label: 'Dark', value: 'dark' },
            { label: 'Light', value: 'light' },
          ],
        },
        {
          name: 'connectionAnimationsPaused',
          type: 'checkbox',
          defaultValue: false,
          label: 'Pause connection flow animations',
        },
        {
          name: 'recentBots',
          type: 'array',
          maxRows: 5,
          admin: {
            description: 'Recently accessed bots shown in the sidebar.',
          },
          fields: [
            {
              name: 'id',
              type: 'text',
              required: true,
            },
            {
              name: 'name',
              type: 'text',
              required: true,
            },
            {
              name: 'avatar',
              type: 'text',
            },
            {
              name: 'accessedAt',
              type: 'number',
              required: true,
            },
          ],
        },
      ],
    },
    {
      name: 'maxBots',
      type: 'number',
      defaultValue: 100,
      min: 1,
      required: true,
      admin: {
        description: 'Maximum number of bots this user can manage.',
      },
      access: {
        read: canReadOwnMaxBots,
        update: canUpdateMaxBots,
      },
    },
    {
      name: 'flags',
      type: 'select',
      hasMany: true,
      defaultValue: [],
      options: [{ label: 'Banned', value: 'banned' }],
      admin: {
        description: 'Administrative flags applied to this user.',
      },
    },
    {
      name: 'billing',
      type: 'group',
      access: {
        read: canAccessOwnBilling,
        update: () => false,
      },
      fields: [
        {
          name: 'stripeCustomerId',
          type: 'text',
          index: true,
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'stripeSubscriptionId',
          type: 'text',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'subscriptionStatus',
          type: 'select',
          defaultValue: 'none',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Active', value: 'active' },
            { label: 'Trialing', value: 'trialing' },
            { label: 'Past due', value: 'past_due' },
            { label: 'Canceled', value: 'canceled' },
            { label: 'Incomplete', value: 'incomplete' },
          ],
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'subscriptionPeriodEnd',
          type: 'date',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'subscriptionCancelAtPeriodEnd',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'adminActions',
          type: 'ui',
          admin: {
            components: {
              Field: 'src/payload/components/user-billing-admin-actions#default',
            },
            condition: (_data, _siblingData, { operation }) => operation === 'update',
          },
        },
      ],
    },
  ],
  endpoints: [
    cancelUserSubscriptionEndpoint,
    unlinkStripeCustomerEndpoint,
    generateUserCouponEndpoint,
  ],
  timestamps: true,
}

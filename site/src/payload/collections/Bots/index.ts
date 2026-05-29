import type { CollectionConfig } from 'payload'

import isOwner from './access/collection/isOwner'
import { getNewBotInfo, postNewBotInfo } from './endpoints/details'

export const Bots: CollectionConfig = {
  slug: 'bots',
  access: {
    create: () => false, // TODO: Admin only
    delete: isOwner,
    read: isOwner, // TODO: Admin only
    update: isOwner,
  },
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'botId',
      type: 'text',
    },
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'avatar',
      type: 'text',
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      hasMany: false,
    },
  ],
  hooks: {
    beforeChange: [
      async ({ req: { user }, operation, data }) => {
        if (operation === 'create' && user) {
          data.owner = user.id
        }
        return data
      },
    ],
  },
  endpoints: [getNewBotInfo, postNewBotInfo],
  timestamps: true,
}

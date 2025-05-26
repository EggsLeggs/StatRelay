import type { CollectionConfig } from 'payload'

import ownerOrAdmin from './access/collection/owner'
import { getNewBotInfo, postNewBotInfo } from './endpoints/details'
import { admin } from '@/payload/access/admin'
import { uniquePerUser } from './validations/uniquePerUser'
import { setOwner } from './hooks/collection/beforeChange/setOwner'

export const Bots: CollectionConfig = {
  slug: 'bots',
  access: {
    create: admin,
    delete: ownerOrAdmin,
    read: ownerOrAdmin,
    update: admin,
  },
  admin: {
    useAsTitle: 'name',
    group: 'User Collections',
  },
  fields: [
    {
      name: 'botId',
      type: 'text',
      validate: uniquePerUser,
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
      required: true,
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      hasMany: false,
    },
  ],
  hooks: {
    beforeChange: [setOwner],
  },
  endpoints: [getNewBotInfo, postNewBotInfo],
  timestamps: true,
}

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
  ],
  timestamps: true,
}

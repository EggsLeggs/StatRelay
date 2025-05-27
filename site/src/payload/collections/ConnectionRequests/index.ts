import type { CollectionConfig } from 'payload'

import { authenticated } from '@/payload/access/authenticated'
import authorOrAdmin from './access/collection/author'
import { admin } from '@/payload/access/admin'

export const ConnectionRequests: CollectionConfig = {
  slug: 'connectionRequests',
  access: {
    create: authenticated,
    delete: () => false,
    read: authorOrAdmin,
    update: admin,
  },
  admin: {
    defaultColumns: ['connectionName', 'status'],
    useAsTitle: 'connectionName',
    group: 'Admin Collections',
  },
  fields: [
    {
      name: 'connectionName',
      type: 'text',
      required: true,
    },
    {
      name: 'requestDescription',
      type: 'textarea',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Accepted', value: 'accepted' },
        { label: 'Implemented', value: 'implemented' },
        { label: 'Rejected', value: 'rejected' },
      ],
      defaultValue: 'pending',
      access: {
        create: () => false,
      },
    },
    {
      name: 'adminComments',
      type: 'array',
      fields: [
        {
          name: 'comment',
          type: 'textarea',
        },
      ],
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: 'This will be set automatically when this document is created',
      },
    },
  ],
  timestamps: true,
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        if (req.user) {
          if (operation === 'create') {
            data.createdBy = req.user.id
          }
          return data
        }
      },
    ],
  },
}

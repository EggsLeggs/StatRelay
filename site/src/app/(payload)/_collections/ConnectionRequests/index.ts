import type { CollectionConfig, PayloadComponent } from 'payload'

import { authenticated } from '../../../../access/authenticated'

export const ConnectionRequests: CollectionConfig = {
  slug: 'connectionRequests',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['connectionName', 'status'],
    useAsTitle: 'connectionName',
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
      required: true,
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

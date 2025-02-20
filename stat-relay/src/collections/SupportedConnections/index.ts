import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'

export const SupportedConnections: CollectionConfig = {
  slug: 'supportedConnections',
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
  },
  fields: [
    {
      name: 'displayName',
      type: 'text',
    },
    {
      name: 'baseUrl',
      type: 'text',
    },
    {
      name: 'statPostPath',
      type: 'text',
    },
  ],
  timestamps: true,
}

import type { CollectionConfig } from 'payload'

import { authenticated } from '@/payload/access/authenticated'
import { isAdmin } from '@/payload/access/isAdmin'
import { isValidHttpUrl, isValidRelayApiBaseUrl, isValidRelayEndpoint } from '@/lib/isValidUrl'

export const SupportedConnections: CollectionConfig = {
  slug: 'supportedConnections',
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: authenticated,
    update: isAdmin,
  },
  admin: {
    defaultColumns: ['displayName'],
    useAsTitle: 'displayName',
    group: 'Admin Collections',
  },
  fields: [
    {
      name: 'displayName',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          name: 'branding',
          fields: [
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                description: 'Try to use a square image for best results.',
              },
            },
            {
              name: 'logoBackgroundColor',
              type: 'text',
              required: true,
              validate: (value: string | undefined | null) => {
                if (typeof value !== 'string' || !/^#([0-9A-F]{3}){1,2}$/i.test(value)) {
                  return 'Color must be a valid hex code.'
                }
                return true
              },
            },
            {
              name: 'pageUrl',
              type: 'text',
              required: true,
              validate: (value: string | undefined | null) =>
                value && isValidHttpUrl(value) ? true : 'URL must be valid.',
            },
          ],
        },
        {
          name: 'apiConfiguration',
          fields: [
            {
              name: 'apiBaseUrl',
              type: 'text',
              required: true,
              validate: (value: string | undefined | null) =>
                value && isValidRelayApiBaseUrl(value)
                  ? true
                  : 'API base URL must be a public HTTPS URL.',
            },
            {
              name: 'relayMinIntervalMs',
              type: 'number',
              defaultValue: 1000,
              admin: {
                description:
                  'Minimum milliseconds between outbound relay requests to this service (global IP rate limit).',
              },
            },
            {
              name: 'lastRelaySentAt',
              type: 'date',
              admin: {
                readOnly: true,
                hidden: true,
              },
            },
            {
              name: 'postStats',
              label: 'Post Stats Configuration',
              type: 'group',
              fields: [
                {
                  name: 'endpoint',
                  type: 'text',
                  required: true,
                  validate: (value: string | undefined | null) =>
                    isValidRelayEndpoint(value)
                      ? true
                      : 'Endpoint must be an absolute path without traversal segments.',
                  admin: {
                    description: 'The string ":bot_id" will be replaced with the bot\'s ID.',
                  },
                },
                {
                  name: 'headers',
                  type: 'array',
                  admin: {
                    components: {
                      RowLabel: {
                        path: 'src/payload/components/array-field-title',
                        clientProps: {
                          labelPrefix: 'Header',
                          labelValueField: 'key',
                        },
                      },
                    },
                  },
                  required: true,
                  fields: [
                    {
                      name: 'key',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'value',
                      type: 'text',
                      admin: {
                        description: 'The string ":token" will be replaced with the bot\'s token.',
                      },
                      required: true,
                    },
                  ],
                },
                {
                  name: 'bodyOptions',
                  type: 'array',
                  required: true,
                  admin: {
                    components: {
                      RowLabel: {
                        path: 'src/payload/components/array-field-title',
                        clientProps: {
                          labelPrefix: 'Header',
                          labelValueField: 'value',
                        },
                      },
                    },
                  },
                  fields: [
                    {
                      name: 'key',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'value',
                      type: 'select',
                      required: true,
                      options: [
                        {
                          label: 'Server Count',
                          value: ':serverCount',
                        },
                        {
                          label: 'Shard Count',
                          value: ':shardCount',
                        },
                        {
                          label: 'User Count',
                          value: ':userCount',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  timestamps: true,
}

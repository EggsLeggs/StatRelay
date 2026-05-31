import type { CollectionConfig } from 'payload'

import isOwner from './access/isOwner'

export const RelayLogs: CollectionConfig = {
  slug: 'relayLogs',
  access: {
    create: () => false,
    delete: isOwner,
    read: isOwner,
    update: () => false,
  },
  admin: {
    defaultColumns: ['bot', 'status', 'receivedAt'],
    useAsTitle: 'id',
  },
  fields: [
    {
      name: 'bot',
      type: 'relationship',
      relationTo: 'bots',
      required: true,
      index: true,
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'received',
      options: [
        { label: 'Received', value: 'received' },
        { label: 'Processing', value: 'processing' },
        { label: 'Completed', value: 'completed' },
        { label: 'Partial failure', value: 'partial_failure' },
        { label: 'Failed', value: 'failed' },
        { label: 'Rejected', value: 'rejected' },
      ],
    },
    {
      name: 'rejectionCode',
      type: 'select',
      options: [
        { label: 'Bot inactive', value: 'bot_inactive' },
        { label: 'Subscription required', value: 'subscription_required' },
      ],
    },
    {
      name: 'stats',
      type: 'group',
      fields: [
        { name: 'serverCount', type: 'number', required: true },
        { name: 'shardCount', type: 'number', required: true },
        { name: 'userCount', type: 'number', required: true },
      ],
    },
    {
      name: 'receivedAt',
      type: 'date',
      required: true,
    },
    {
      name: 'completedAt',
      type: 'date',
    },
    {
      name: 'connections',
      type: 'array',
      fields: [
        {
          name: 'connection',
          type: 'relationship',
          relationTo: 'botConnections',
          required: true,
        },
        {
          name: 'integrationName',
          type: 'text',
          required: true,
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Sending', value: 'sending' },
            { label: 'Confirmed', value: 'confirmed' },
            { label: 'Failed', value: 'failed' },
            { label: 'Skipped', value: 'skipped' },
          ],
        },
        {
          name: 'skipReason',
          type: 'select',
          options: [
            { label: 'Disabled', value: 'disabled' },
            { label: 'Unconfigured', value: 'unconfigured' },
            { label: 'Bot inactive', value: 'bot_inactive' },
            { label: 'Superseded', value: 'superseded' },
            { label: 'Max retries exceeded', value: 'max_retries_exceeded' },
          ],
        },
        { name: 'sentAt', type: 'date' },
        { name: 'confirmedAt', type: 'date' },
        { name: 'httpStatus', type: 'number' },
        { name: 'error', type: 'text' },
        { name: 'responseSnippet', type: 'textarea' },
      ],
    },
  ],
  timestamps: true,
}

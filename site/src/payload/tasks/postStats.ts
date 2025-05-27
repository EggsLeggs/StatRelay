import { TaskConfig } from 'payload'

export const postStats: TaskConfig<'postStats'> = {
  retries: 2,
  slug: 'postStats',
  inputSchema: [
    {
      name: 'id',
      type: 'text',
      required: true,
    },
    {
      name: 'shardCount',
      type: 'number',
    },
    {
      name: 'guildCount',
      type: 'number',
      required: true,
    },
    {
      name: 'userCount',
      type: 'number',
      required: true,
    },
    {
      name: 'connectionAuthToken',
      type: 'text',
      required: true,
    },
    {
      name: 'connection',
      type: 'relationship',
      relationTo: 'supportedConnections',
      required: true,
    },
  ],
  outputSchema: [
    {
      name: 'statusCode',
      type: 'text',
      required: true,
    },
  ],
  handler: async ({ input, job, req }) => {
    return { statusCode: '200' }
  },
}

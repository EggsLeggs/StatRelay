import { env } from '@/env'

import { CloudTasksClient } from '@google-cloud/tasks'

export const cloudTasksClient = new CloudTasksClient({
  projectId: env.GOOGLE_CLOUD_PROJECT_ID,
  credentials: env.GOOGLE_CLOUD_CREDENTIALS ? JSON.parse(env.GOOGLE_CLOUD_CREDENTIALS) : undefined,
})

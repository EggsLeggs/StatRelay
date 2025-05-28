import { env } from '@/env'
import { CloudTasksClient } from '@google-cloud/tasks'

export const cloudTasksClient = new CloudTasksClient({
  projectId: env.GCP_PROJECT_ID,
})

import { serverEnv } from '@/env.server'
import { CloudTasksClient } from '@google-cloud/tasks'

export const cloudTasksClient = new CloudTasksClient({
  projectId: serverEnv.GCP_PROJECT_ID,
})

import { gcsStorage } from '@payloadcms/storage-gcs'
import type { Plugin } from 'payload'
import type { StorageOptions } from '@google-cloud/storage'

import { env } from '@/env'
import { CONNECTION_ICONS_MEDIA_PREFIX } from '@/lib/media-url'
import { createGcsAuthClient, isGcsWorkloadIdentityConfigured } from '@/lib/gcs-auth'

function parseGcsCredentials(): StorageOptions['credentials'] | undefined {
  if (!env.GCS_CREDENTIALS) {
    return undefined
  }

  try {
    return JSON.parse(env.GCS_CREDENTIALS) as StorageOptions['credentials']
  } catch {
    throw new Error('GCS_CREDENTIALS must be valid JSON (service account key).')
  }
}

function buildStorageOptions(): StorageOptions {
  const authClient = createGcsAuthClient()

  if (authClient) {
    return {
      projectId: env.GCS_PROJECT_ID,
      authClient,
    }
  }

  return {
    projectId: env.GCS_PROJECT_ID,
    credentials: parseGcsCredentials(),
  }
}

export function gcsStoragePlugin(): Plugin | null {
  if (!env.GCS_BUCKET) {
    return null
  }

  if (!env.GCS_PROJECT_ID) {
    throw new Error('GCS_PROJECT_ID is required when GCS_BUCKET is set.')
  }

  const hasPartialWif =
    Boolean(env.GCP_PROJECT_NUMBER || env.GCP_SERVICE_ACCOUNT_EMAIL) &&
    !isGcsWorkloadIdentityConfigured()

  if (hasPartialWif) {
    throw new Error(
      'Set all workload identity vars: GCP_PROJECT_NUMBER, GCP_SERVICE_ACCOUNT_EMAIL, GCP_WORKLOAD_IDENTITY_POOL_ID, GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID.',
    )
  }

  if (
    process.env.VERCEL === '1' &&
    !isGcsWorkloadIdentityConfigured() &&
    !env.GCS_CREDENTIALS
  ) {
    throw new Error(
      'On Vercel, configure GCS workload identity (GCP_* vars) or omit GCS_BUCKET to use local media.',
    )
  }

  return gcsStorage({
    collections: {
      media: {
        prefix: CONNECTION_ICONS_MEDIA_PREFIX,
      },
    },
    bucket: env.GCS_BUCKET,
    // Server-side uploads only (icons are small; avoids iam.serviceAccounts.signBlob for signed URLs on WIF).
    clientUploads: false,
    options: buildStorageOptions(),
  })
}

import { getVercelOidcToken } from '@vercel/oidc'
import { ExternalAccountClient } from 'google-auth-library'
import type { AuthClient } from 'google-auth-library'

import { env } from '@/env'

export function isGcsWorkloadIdentityConfigured(): boolean {
  return Boolean(
    env.GCS_BUCKET &&
      env.GCS_PROJECT_ID &&
      env.GCP_PROJECT_NUMBER &&
      env.GCP_SERVICE_ACCOUNT_EMAIL &&
      env.GCP_WORKLOAD_IDENTITY_POOL_ID &&
      env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID,
  )
}

export function createGcsAuthClient(): AuthClient | undefined {
  if (!isGcsWorkloadIdentityConfigured()) {
    return undefined
  }

  const client = ExternalAccountClient.fromJSON({
    type: 'external_account',
    audience: `//iam.googleapis.com/projects/${env.GCP_PROJECT_NUMBER}/locations/global/workloadIdentityPools/${env.GCP_WORKLOAD_IDENTITY_POOL_ID}/providers/${env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID}`,
    subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    token_url: 'https://sts.googleapis.com/v1/token',
    service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${env.GCP_SERVICE_ACCOUNT_EMAIL}:generateAccessToken`,
    subject_token_supplier: {
      getSubjectToken: async () => getVercelOidcToken(),
    },
  })

  if (!client) {
    throw new Error('Failed to create GCS workload identity auth client.')
  }

  return client
}

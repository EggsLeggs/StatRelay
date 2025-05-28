import { SecretManagerServiceClient } from '@google-cloud/secret-manager'

// Initialize the client once
const client = new SecretManagerServiceClient()

// This is needed before the env system is initialized
const GCP_PROJECT_ID = process.env.GCP_PROJECT_ID

if (!GCP_PROJECT_ID) {
  throw new Error('GCP_PROJECT_ID environment variable is required')
}

// Runtime secrets storage
export const runtimeSecrets = new Map<string, string>()

export const getSecret = async (name: string): Promise<string> => {
  try {
    const [version] = await client.accessSecretVersion({
      name: `projects/${GCP_PROJECT_ID}/secrets/${name}/versions/latest`,
    })
    const payload = version.payload?.data?.toString()
    if (!payload) {
      throw new Error(`No payload found for secret: ${name}`)
    }
    return payload
  } catch (error) {
    console.error(`Error accessing secret ${name}:`, error)
    throw error
  }
}

export async function loadSecrets(): Promise<void> {
  if (typeof window !== 'undefined') return // Skip on client-side

  try {
    const secretsToLoad = {
      MONGODB_URI: 'MONGODB_URI',
      PAYLOAD_SECRET: 'PAYLOAD_SECRET',
      DISCORD_CLIENT_SECRET: 'DISCORD_CLIENT_SECRET',
      STRIPE_SECRET_KEY: 'STRIPE_SECRET_KEY',
      STRIPE_WEBHOOKS_ENDPOINT_SECRET: 'STRIPE_WEBHOOKS_ENDPOINT_SECRET',
    }

    // Load all secrets in parallel
    const results = await Promise.allSettled(
      Object.entries(secretsToLoad).map(async ([key, secretName]) => {
        if (process.env.USE_GCP_SECRET_MANAGER !== 'true') {
          console.info(`🔐 ⤳ ℹ️ Using env variable for ${secretName} instead of GCP Secret Manager`)
          return { key, value: process.env[secretName] }
        }
        try {
          const value = await getSecret(secretName)
          return { key, value }
        } catch (_error) {
          // error if the secret is not found or cannot be accessed
          console.error(`🔐 ⤳ ❌ Failed to load secret ${secretName} from Secret Manager`)
          throw new Error(`Failed to load secret ${secretName}`)
        }
      }),
    )

    // Store successful results
    results.forEach((result) => {
      if (result.status === 'fulfilled' && result.value.value) {
        runtimeSecrets.set(result.value.key, result.value.value)
      }
    })
  } catch (_error) {
    console.error('🔐 ⤳ ❌ Error loading secrets from Secret Manager or environment variables')
  }
}

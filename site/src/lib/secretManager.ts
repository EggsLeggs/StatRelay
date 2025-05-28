import { SecretManagerServiceClient } from '@google-cloud/secret-manager'

// Initialize the client once
const client = new SecretManagerServiceClient()

// This is needed before the env system is initialized
const GCP_PROJECT_ID = process.env.GCP_PROJECT_ID

if (!GCP_PROJECT_ID) {
  throw new Error('GCP_PROJECT_ID environment variable is required')
}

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

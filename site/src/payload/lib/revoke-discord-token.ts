import { env } from '@/env'

const REVOKE_TIMEOUT_MS = 8_000

export async function revokeDiscordToken(token: string): Promise<void> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REVOKE_TIMEOUT_MS)

  try {
    const response = await fetch('https://discord.com/api/oauth2/token/revoke', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: env.DISCORD_CLIENT_ID,
        client_secret: env.DISCORD_CLIENT_SECRET,
        token,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`Failed to revoke Discord token: ${response.status}`)
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Discord token revoke request timed out')
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

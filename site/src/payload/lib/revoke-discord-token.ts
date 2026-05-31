import { env } from '@/env'

export async function revokeDiscordToken(token: string): Promise<void> {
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
  })

  if (!response.ok) {
    throw new Error(`Failed to revoke Discord token: ${response.status}`)
  }
}

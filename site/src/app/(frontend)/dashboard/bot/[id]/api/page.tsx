import { headers as getHeaders } from 'next/headers'

import { BotApiView } from '@/components/bot-api-view'
import { env } from '@/env'
import { withPayloadRetry } from '@/lib/payload'

export default async function BotApiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    const bot = await payload.findByID({
      collection: 'bots',
      id,
      select: {
        authTokenHash: true,
        serverCount: true,
        shardCount: true,
        userCount: true,
      },
      user: user ?? undefined,
      overrideAccess: false,
    })

    return (
      <BotApiView
        endpoint={`${env.SITE_URL}/api/bots/${id}/relay`}
        hasAuthToken={Boolean(bot.authTokenHash)}
        initialStats={{
          serverCount: bot.serverCount ?? 1,
          shardCount: bot.shardCount ?? 1,
          userCount: bot.userCount ?? 1,
        }}
      />
    )
  })
}

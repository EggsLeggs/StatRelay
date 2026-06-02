import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'

import { LogsView } from '@/components/logs-view'
import { withPayloadRetry } from '@/lib/payload'
import { getIntegrationBrandingByName, getRelayLogsForUser } from '@/lib/relay-logs'

export default async function LogsPage() {
  return withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    if (!user) {
      redirect('/login')
    }

    const [logs, integrationBrandingByName, { docs: bots }] = await Promise.all([
      getRelayLogsForUser(payload, user),
      getIntegrationBrandingByName(payload, user),
      payload.find({
        collection: 'bots',
        draft: false,
        limit: 1000,
        pagination: false,
        overrideAccess: false,
        user,
        select: {
          name: true,
          avatar: true,
        },
      }),
    ])

    return (
      <LogsView
        logs={logs}
        bots={bots}
        integrationBrandingByName={integrationBrandingByName}
      />
    )
  })
}

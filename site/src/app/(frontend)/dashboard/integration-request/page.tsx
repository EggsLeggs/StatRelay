import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'

import { IntegrationRequestView } from '@/components/integration-request-view'
import { withPayloadRetry } from '@/lib/payload'

export default async function IntegrationRequestPage() {
  return withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    if (!user) {
      redirect('/login')
    }

    const [requests, integrations] = await Promise.all([
      payload.find({
        collection: 'connectionRequests',
        draft: false,
        limit: 1000,
        pagination: false,
        depth: 1,
        overrideAccess: false,
        user,
      }),
      payload.find({
        collection: 'supportedConnections',
        draft: false,
        limit: 1000,
        pagination: false,
        select: {
          displayName: true,
          branding: true,
        },
        overrideAccess: false,
        user,
      }),
    ])

    return (
      <IntegrationRequestView
        requests={requests.docs}
        integrations={integrations}
        currentUserId={user.id}
      />
    )
  })
}

import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

import { IntegrationRequestView } from '@/components/integration-request-view'

export default async function IntegrationRequestPage() {
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  const [requests, integrations] = await Promise.all([
    payload.find({
      collection: 'connectionRequests',
      draft: false,
      limit: 1000,
      pagination: false,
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
    }),
  ])

  return <IntegrationRequestView requests={requests.docs} integrations={integrations} />
}

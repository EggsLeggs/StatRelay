import payloadConfig from '@payload-config'
import { getPayload } from 'payload'
import { IntegrationRequestTableClient } from './integration-request-table-client'

export async function IntegrationRequestTable() {
  const payload = await getPayload({ config: payloadConfig })

  const { docs: integrationRequests } = await payload.find({
    collection: 'connectionRequests',
    draft: false,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
  })

  return <IntegrationRequestTableClient integrationRequests={integrationRequests} />
}

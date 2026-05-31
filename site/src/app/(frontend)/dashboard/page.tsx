import { headers as getHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

import { DashboardView } from '@/components/dashboard-view'

export default async function DashboardPage() {
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  const { docs: bots } = await payload.find({
    collection: 'bots',
    draft: false,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    user,
  })

  return <DashboardView bots={bots} />
}

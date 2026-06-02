import { headers as getHeaders } from 'next/headers'

import { DashboardView } from '@/components/dashboard-view'
import { withPayloadRetry } from '@/lib/payload'

export default async function DashboardPage() {
  return withPayloadRetry(async (payload) => {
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
  })
}

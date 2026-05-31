import { headers as getHeaders } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'

import { RelayLogDetailView } from '@/components/relay-log-detail-view'
import { getIntegrationBrandingByName, getRelayLogForUser } from '@/lib/relay-logs'

type Props = {
  params: Promise<{ id: string }>
}

export default async function RelayLogDetailPage({ params }: Props) {
  const { id } = await params
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  if (!user) {
    notFound()
  }

  const [relayLog, integrationBrandingByName] = await Promise.all([
    getRelayLogForUser(payload, user, id),
    getIntegrationBrandingByName(payload, user),
  ])

  if (!relayLog) {
    notFound()
  }

  return (
    <RelayLogDetailView
      relayLog={relayLog}
      integrationBrandingByName={integrationBrandingByName}
    />
  )
}

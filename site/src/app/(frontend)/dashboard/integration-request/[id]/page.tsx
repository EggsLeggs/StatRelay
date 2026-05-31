import { headers as getHeaders } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'

import { IntegrationRequestDetailView } from '@/components/integration-request-detail-view'
import { isAdminUser } from '@/payload/access/isAdmin'

type Props = {
  params: Promise<{ id: string }>
}

export default async function IntegrationRequestDetailPage({ params }: Props) {
  const { id } = await params
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  if (!user) {
    notFound()
  }

  let request
  try {
    request = await payload.findByID({
      collection: 'connectionRequests',
      id,
      depth: 1,
      overrideAccess: false,
      user,
    })
  } catch {
    notFound()
  }

  return (
    <IntegrationRequestDetailView
      request={request}
      currentUserId={user.id}
      isAdmin={isAdminUser(user)}
      referenceTime={Date.now()}
    />
  )
}

import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'

import { BillingView } from '@/components/billing-view'
import { getBillingSummary, getMaxBots } from '@/lib/billing'
import { syncBillingFromStripe } from '@/lib/stripe-sync'

type Props = {
  searchParams: Promise<{
    success?: string
    canceled?: string
  }>
}

export default async function BillingPage({ searchParams }: Props) {
  const params = await searchParams
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  if (!user) {
    redirect('/login')
  }

  let currentUser = user

  if (currentUser.billing?.stripeCustomerId) {
    currentUser = await syncBillingFromStripe(payload, user)
  }

  const maxBots = getMaxBots(currentUser)

  const bots = await payload.find({
    collection: 'bots',
    where: {
      owner: { equals: currentUser.id },
    },
    limit: maxBots,
    pagination: false,
    depth: 0,
    overrideAccess: false,
    user: currentUser,
  })

  const summary = getBillingSummary(currentUser, bots.docs)

  return (
    <BillingView
      user={currentUser}
      summary={summary}
      checkoutSuccess={params.success === '1'}
      checkoutCanceled={params.canceled === '1'}
    />
  )
}

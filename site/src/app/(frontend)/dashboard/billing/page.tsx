import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'

import { BillingView } from '@/components/billing-view'
import { getBillingSummary, getMaxBots } from '@/lib/billing'
import { getReadyPayload, withPayloadRetry } from '@/lib/payload'
import { syncBillingFromStripe } from '@/lib/stripe-sync'

type Props = {
  searchParams: Promise<{
    success?: string
    canceled?: string
  }>
}

export default async function BillingPage({ searchParams }: Props) {
  const params = await searchParams

  let currentUser = await withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    if (!user) {
      redirect('/login')
    }

    return user
  })

  const payload = await getReadyPayload()

  if (currentUser.billing?.stripeCustomerId) {
    try {
      currentUser = await syncBillingFromStripe(payload, currentUser)
    } catch (error) {
      payload.logger.error({
        err: error,
        msg: 'Stripe billing sync failed; rendering page with cached billing state',
      })
    }
  }

  return withPayloadRetry(async (payload) => {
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
  })
}

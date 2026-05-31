import Link from 'next/link'
import { AlertCircle } from 'lucide-react'

import { getBillingSummary, SERVER_COUNT_PAID_THRESHOLD } from '@/lib/billing'
import type { Bot, User } from '@/payload/payload-types'

type Props = {
  user: User
  bots: Bot[]
}

export function BillingUpgradeBanner({ user, bots }: Props) {
  const summary = getBillingSummary(user, bots)

  if (summary.blockedLargeBots.length === 0) {
    return null
  }

  return (
    <div className="border-b border-destructive/20 bg-destructive/5 px-4 py-3 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p>
            {summary.blockedLargeBots.length} bot
            {summary.blockedLargeBots.length === 1 ? '' : 's'} with {SERVER_COUNT_PAID_THRESHOLD}+
            servers cannot relay stats on the free plan.
          </p>
        </div>
        <Link
          href="/dashboard/billing"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          View billing
        </Link>
      </div>
    </div>
  )
}

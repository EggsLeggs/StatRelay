'use client'

import Link from 'next/link'
import { useMemo, useState, useTransition, type ReactNode } from 'react'
import { format } from 'date-fns'
import { AlertCircle, Check, CheckCircle2 } from 'lucide-react'

import { createCheckoutSession, createCustomerPortalSession } from '@/actions/billing'
import { DashboardPage } from '@/components/dashboard-page'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  FREE_MAX_ACTIVE_BOTS,
  SERVER_COUNT_PAID_THRESHOLD,
  type BillingSummary,
} from '@/lib/billing'
import { cn } from '@/lib/utils'
import type { User } from '@/payload/payload-types'

type Props = {
  user: User
  summary: BillingSummary
  checkoutSuccess: boolean
  checkoutCanceled: boolean
}

function planLabel(plan: BillingSummary['plan']) {
  return plan === 'pro' ? 'StatRelay Pro' : 'Free'
}

function PlanFeature({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-sm leading-snug text-muted-foreground">
      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        <Check className="h-2.5 w-2.5" strokeWidth={3} />
      </span>
      <span>{children}</span>
    </li>
  )
}

function PlanComparisonCard({
  name,
  price,
  priceNote,
  description,
  features,
  highlighted,
}: {
  name: string
  price: string
  priceNote?: string
  description: string
  features: string[]
  highlighted?: boolean
}) {
  return (
    <div
      className={cn(
        'flex h-full flex-col',
        highlighted && 'md:border-l md:border-border md:pl-6',
      )}
    >
      <h4 className="text-sm font-semibold">{name}</h4>
      <div className="mt-2 flex items-baseline gap-1.5">
        <p className="text-2xl font-semibold tracking-tight">{price}</p>
        {priceNote ? <span className="text-xs text-muted-foreground">{priceNote}</span> : null}
      </div>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{description}</p>
      <ul className="mt-5 space-y-2.5">
        {features.map((feature) => (
          <PlanFeature key={feature}>{feature}</PlanFeature>
        ))}
      </ul>
    </div>
  )
}

function subscriptionStatusLabel(summary: BillingSummary): string | null {
  if (summary.subscriptionStatus === 'canceled' && summary.plan === 'free') {
    return null
  }

  if (
    summary.subscriptionCancelAtPeriodEnd &&
    (summary.subscriptionStatus === 'active' || summary.subscriptionStatus === 'trialing')
  ) {
    return 'Canceling'
  }

  switch (summary.subscriptionStatus) {
    case 'none':
    case 'canceled':
      return null
    case 'past_due':
      return 'Past due'
    case 'incomplete':
      return 'Incomplete'
    default:
      return summary.subscriptionStatus.charAt(0).toUpperCase() + summary.subscriptionStatus.slice(1)
  }
}

export function BillingView({
  user,
  summary,
  checkoutSuccess,
  checkoutCanceled,
}: Props) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const periodEndLabel = useMemo(() => {
    if (!summary.subscriptionPeriodEnd) {
      return null
    }

    const isCancelingAtPeriodEnd =
      summary.subscriptionCancelAtPeriodEnd &&
      (summary.subscriptionStatus === 'active' || summary.subscriptionStatus === 'trialing')

    if (summary.plan !== 'pro' && !isCancelingAtPeriodEnd) {
      return null
    }

    const formatted = format(new Date(summary.subscriptionPeriodEnd), 'd MMM yyyy')
    const prefix = isCancelingAtPeriodEnd ? 'Ends on' : 'Renews on'
    return `${prefix} ${formatted}`
  }, [
    summary.subscriptionPeriodEnd,
    summary.subscriptionCancelAtPeriodEnd,
    summary.subscriptionStatus,
    summary.plan,
  ])

  const subscriptionLabel = subscriptionStatusLabel(summary)

  async function handleSubscribe() {
    setError(null)
    startTransition(async () => {
      const result = await createCheckoutSession()
      if (result?.error) {
        setError(result.error)
      }
    })
  }

  async function handleManageBilling() {
    setError(null)
    startTransition(async () => {
      const result = await createCustomerPortalSession()
      if (result?.error) {
        setError(result.error)
      }
    })
  }

  return (
    <DashboardPage title="Billing">
      <div className="space-y-6">
        {checkoutSuccess ? (
          <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p>Subscription updated. It may take a moment for your plan to reflect here.</p>
          </div>
        ) : null}

        {checkoutCanceled ? (
          <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <p>Checkout was canceled. You can subscribe whenever you are ready.</p>
          </div>
        ) : null}

        {summary.blockedLargeBots.length > 0 ? (
          <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <div>
              <p className="font-medium text-destructive">StatRelay blocked for large bots</p>
              <p className="mt-1 text-muted-foreground">
                {summary.blockedLargeBots.length} bot
                {summary.blockedLargeBots.length === 1 ? '' : 's'} with {SERVER_COUNT_PAID_THRESHOLD}+
                servers cannot relay stats until you subscribe to StatRelay Pro.
              </p>
            </div>
          </div>
        ) : null}

        <section className="rounded-xl border border-border p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Current plan</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold">{planLabel(summary.plan)}</h2>
                {subscriptionLabel ? (
                  <Badge variant={summary.plan === 'pro' ? 'default' : 'secondary'}>
                    {subscriptionLabel}
                  </Badge>
                ) : null}
              </div>
              {periodEndLabel ? (
                <p className="mt-2 text-sm text-muted-foreground">{periodEndLabel}</p>
              ) : null}
              <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {summary.plan === 'pro' ? (
                <Button disabled={isPending} onClick={() => void handleManageBilling()}>
                  Manage subscription
                </Button>
              ) : (
                <Button disabled={isPending} onClick={() => void handleSubscribe()}>
                  Subscribe — £10/year
                </Button>
              )}
            </div>
          </div>

          {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border p-4">
            <p className="text-sm text-muted-foreground">Total bots</p>
            <p className="mt-2 text-2xl font-semibold">
              {summary.totalBots}
              <span className="text-base font-normal text-muted-foreground"> / {summary.maxBots}</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Bots on your account</p>
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="text-sm text-muted-foreground">Active bots</p>
            <p className="mt-2 text-2xl font-semibold">{summary.activeBots}</p>
            {summary.plan === 'free' ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Free plan allows {FREE_MAX_ACTIVE_BOTS} active bot
              </p>
            ) : null}
          </div>
          <div className="rounded-xl border border-border p-4">
            <p className="text-sm text-muted-foreground">Bots with {SERVER_COUNT_PAID_THRESHOLD}+ servers</p>
            <p className="mt-2 text-2xl font-semibold">{summary.largeBots.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">Require StatRelay Pro to relay stats</p>
          </div>
        </section>

        {summary.largeBots.length > 0 ? (
          <section className="rounded-xl border border-border p-6">
            <h3 className="font-semibold">Large bots</h3>
            <ul className="mt-4 space-y-2">
              {summary.largeBots.map((bot) => (
                <li key={bot.id} className="flex items-center justify-between gap-4 text-sm">
                  <Link href={`/dashboard/bot/${bot.id}`} className="font-medium hover:underline">
                    {bot.name ?? 'Untitled bot'}
                  </Link>
                  <span className="text-muted-foreground">{bot.serverCount.toLocaleString()} servers</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="rounded-xl border border-border p-6">
          <h3 className="mb-5 font-semibold">Plans</h3>
          <div className="grid gap-8 md:grid-cols-2 md:gap-6">
            <PlanComparisonCard
              name="Free"
              price="£0"
              description="Best for indie bot developers getting started with StatRelay."
              features={[
                `Relay stats for bots under ${SERVER_COUNT_PAID_THRESHOLD} servers`,
                '1 active bot at a time',
                `Up to ${summary.maxBots} bots total`,
                'Full dashboard access',
              ]}
            />
            <PlanComparisonCard
              name="StatRelay Pro"
              price="£10"
              priceNote="per year"
              description="For developers running bots in larger Discord communities."
              highlighted
              features={[
                `Relay stats for bots with ${SERVER_COUNT_PAID_THRESHOLD}+ servers`,
                'All bots can be active',
                `Up to ${summary.maxBots} bots total`,
                'Full dashboard access',
              ]}
            />
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Need more than {summary.maxBots} bots? Contact the team to arrange a higher limit.
          </p>
        </section>
      </div>
    </DashboardPage>
  )
}

import { headers as getHeaders } from 'next/headers.js'
import { redirect } from 'next/navigation'
import qs from 'qs'

import { AppSidebar } from '@/components/app-sidebar'
import { BillingUpgradeBanner } from '@/components/billing-upgrade-banner'
import { SeedUserPreferences } from '@/components/seed-user-preferences'
import { withPayloadRetry } from '@/lib/payload'

type Props = {
  children: React.ReactNode
  contentClassName?: string
}

export async function AppShell({ children, contentClassName }: Props) {
  return withPayloadRetry(async (payload) => {
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    if (!user) {
      const query = qs.stringify(
        {
          reason: 'session-expired',
          redirect: '/dashboard',
        },
        { addQueryPrefix: true },
      )

      redirect(`/login${query}`)
    }

    const userName = user.name ?? user.email.split('@')[0] ?? 'User'

    const bots = await payload.find({
      collection: 'bots',
      where: {
        owner: { equals: user.id },
      },
      limit: 100,
      pagination: false,
      depth: 0,
      overrideAccess: false,
      user,
    })

    return (
      <>
        <SeedUserPreferences preferences={user.preferences} />
        <div className="flex h-dvh overflow-hidden bg-sidebar text-foreground md:py-3 md:pr-3">
          <AppSidebar
            userName={userName}
            userEmail={user.email}
            userAvatar={user.avatar}
          />
          <main className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-none border-0 bg-background md:rounded-lg md:border md:border-border">
              <BillingUpgradeBanner user={user} bots={bots.docs} />
              {contentClassName ? (
                <div className={contentClassName}>{children}</div>
              ) : (
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
              )}
            </div>
          </main>
        </div>
      </>
    )
  })
}

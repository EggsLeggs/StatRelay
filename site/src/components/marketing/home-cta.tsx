import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { siteLinks } from '@/lib/site-links'
import type { User } from '@/payload/payload-types'

import { HomeSection } from './home-section'

type Props = {
  user: User | null
}

export function HomeCta({ user }: Props) {
  return (
    <HomeSection
      id="cta"
      className="py-8 md:py-12"
    >
      <div className="rounded-xl border border-border/60 bg-background/90 px-6 py-10 text-center shadow-sm backdrop-blur-sm md:px-12 md:py-14">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {user ? 'Ready to manage your bots?' : 'Start relaying bot stats today'}
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">
          {user
            ? 'Open the dashboard to update connections, review logs, and keep listings in sync.'
            : 'Sign in with Discord to add your bot, connect listing sites, and send your first stats payload.'}
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href={user ? '/dashboard' : '/login'}>
              {user ? 'Go to dashboard' : 'Sign in with Discord'}
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={siteLinks.discord} target="_blank" rel="noopener noreferrer">
              Join the community
            </a>
          </Button>
        </div>
      </div>
    </HomeSection>
  )
}

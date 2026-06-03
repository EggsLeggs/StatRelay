'use client'

import Link from 'next/link'

import { HomeHeroFlow } from '@/components/marketing/home-hero-flow'
import { PatternedBackground } from '@/components/patterned-background'
import { Button } from '@/components/ui/button'
import type { User } from '@/payload/payload-types'

type Props = {
  user: User | null
}

export function HomeHero({ user }: Props) {
  const primaryHref = user ? '/dashboard' : '/login'
  const primaryLabel = user ? 'Open dashboard' : 'Get started free'

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-balance text-foreground md:text-4xl lg:text-5xl">
          Relay your bot stats
          <span className="block">to every listing site</span>
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">
          Post server counts and metrics to StatRelay once. We forward them to Top.gg, Discord Bots,
          and the other directories you connect, without a separate integration for each one.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href={primaryHref}>{primaryLabel}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="#faq">See how it works</Link>
          </Button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border/60 bg-background shadow-sm">
        <div className="m-2 md:m-3">
          <div className="relative overflow-hidden rounded-lg border border-border/40 bg-background">
            <PatternedBackground className="opacity-50" />
            <div className="relative z-10 flex items-center justify-center">
              <HomeHeroFlow />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

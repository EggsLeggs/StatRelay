import Image from 'next/image'
import Link from 'next/link'
import { Bot } from 'lucide-react'

import { PatternedBackground } from '@/components/patterned-background'
import type { Bot as BotType } from '@/payload/payload-types'

export function BotCard({ bot }: { bot: BotType }) {
  return (
    <Link
      href={`/dashboard/bot/${bot.id}`}
      className="group relative flex aspect-[16/9] flex-col items-center justify-center overflow-hidden rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors hover:bg-muted dark:hover:bg-background"
    >
      <PatternedBackground />
      <div className="relative z-10 mb-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
        {bot.avatar ? (
          <Image
            src={bot.avatar}
            alt=""
            width={48}
            height={48}
            className="h-full w-full object-cover"
          />
        ) : (
          <Bot className="h-6 w-6 text-muted-foreground" />
        )}
      </div>
      <h2 className="relative z-10 text-center text-sm font-semibold">{bot.name ?? 'Untitled bot'}</h2>
      {bot.botId ? (
        <p className="relative z-10 mt-1.5 text-center text-[11px] font-medium tracking-wide text-muted-foreground">
          {bot.botId}
        </p>
      ) : null}
    </Link>
  )
}

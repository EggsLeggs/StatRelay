'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Bot, CircleCheck, CircleOff } from 'lucide-react'

import { PatternedBackground } from '@/components/patterned-background'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import type { Bot as BotType } from '@/payload/payload-types'

export function BotCard({ bot, priority }: { bot: BotType; priority?: boolean }) {
  const isActive = bot.active !== false

  return (
    <Link
      href={`/dashboard/bot/${bot.id}`}
      className="group relative flex aspect-[16/9] flex-col items-center justify-center overflow-hidden rounded-lg border border-border bg-card p-4 text-card-foreground transition-colors hover:bg-muted dark:hover:bg-background"
    >
      <PatternedBackground />
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="absolute top-3 right-3 z-20 inline-flex rounded-md p-1 text-muted-foreground">
            {isActive ? (
              <CircleCheck className="h-4 w-4" aria-hidden />
            ) : (
              <CircleOff className="h-4 w-4" aria-hidden />
            )}
            <span className="sr-only">{isActive ? 'Active' : 'Inactive'}</span>
          </span>
        </TooltipTrigger>
        <TooltipContent side="left">{isActive ? 'Active' : 'Inactive'}</TooltipContent>
      </Tooltip>
      <div className="relative z-10 mb-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
        {bot.avatar ? (
          <Image
            src={bot.avatar}
            alt=""
            width={48}
            height={48}
            priority={priority}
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

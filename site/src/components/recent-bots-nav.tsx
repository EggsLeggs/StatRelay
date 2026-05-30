'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bot, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  getRecentBots,
  RECENT_BOTS_UPDATED_EVENT,
  removeRecentBot,
  type RecentBot,
} from '@/lib/recent-bots'

type Props = {
  collapsed: boolean
}

function BotNavItem({
  bot,
  pathname,
  collapsed,
  onRemove,
}: {
  bot: RecentBot
  pathname: string
  collapsed: boolean
  onRemove: (id: string) => void
}) {
  const href = `/dashboard/bot/${bot.id}`
  const active = pathname === href || pathname.startsWith(`${href}/`)

  return (
    <div className={cn('group relative', collapsed ? '' : 'w-full')}>
      <Link
        href={href}
        title={collapsed ? bot.name : undefined}
        className={cn(
          'flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors',
          collapsed ? 'justify-center' : 'w-full pr-8',
          active
            ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
            : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        )}
      >
        {bot.avatar ? (
          <Image
            src={bot.avatar}
            alt=""
            width={16}
            height={16}
            className="h-4 w-4 shrink-0 rounded-full object-cover"
          />
        ) : (
          <Bot className="h-4 w-4 shrink-0" />
        )}
        {!collapsed && <span className="min-w-0 flex-1 truncate">{bot.name}</span>}
      </Link>
      <button
        type="button"
        aria-label={`Remove ${bot.name} from recent bots`}
        onClick={() => onRemove(bot.id)}
        className={cn(
          'absolute top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-sidebar-accent hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 group-hover:opacity-100',
          collapsed ? 'right-0.5' : 'right-1',
        )}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function RecentBotsNav({ collapsed }: Props) {
  const pathname = usePathname()
  const [recentBots, setRecentBots] = useState<RecentBot[]>([])

  useEffect(() => {
    function refresh() {
      setRecentBots(getRecentBots())
    }

    refresh()
    window.addEventListener(RECENT_BOTS_UPDATED_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(RECENT_BOTS_UPDATED_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  if (recentBots.length === 0) {
    return null
  }

  return (
    <>
      <Separator className={cn('my-3 bg-sidebar-border', collapsed ? 'mx-1' : 'mx-2')} />

      {!collapsed && (
        <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-muted-foreground">
          Recent bots
        </p>
      )}

      {recentBots.map((bot) => (
        <BotNavItem
          key={bot.id}
          bot={bot}
          pathname={pathname}
          collapsed={collapsed}
          onRemove={removeRecentBot}
        />
      ))}
    </>
  )
}

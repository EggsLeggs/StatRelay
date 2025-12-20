'use client'
import type React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

import { Button } from '@/components/ui/button'
import { Bot } from '@/payload/payload-types'

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  bot: Bot
}

export function BotNav({ ...props }: SidebarNavProps) {
  const currentPath = usePathname()

  return (
    <div className="flex justify-between items-center pt-4 pb-4 px-6 border-b border-border">
      <nav className="flex items-center gap-1">
        <Link href={`/dashboard/bot/${props.bot.id}`}>
          <Button
            variant={currentPath === `/dashboard/bot/${props.bot.id}` ? 'default' : 'ghost'}
            className="h-9"
          >
            Integrations
          </Button>
        </Link>
        <Link href={`/dashboard/bot/${props.bot.id}/api`}>
          <Button
            variant={currentPath === `/dashboard/bot/${props.bot.id}/api` ? 'default' : 'ghost'}
            className="h-9"
          >
            API
          </Button>
        </Link>
      </nav>
      <div className="flex items-center gap-2">
        <Image
          src={props.bot.avatar || '/default-avatar.png'}
          alt="Bot Icon"
          width={32}
          height={32}
          className="rounded-md"
        />
        <p className="font-semibold text-sm">{props.bot.name}</p>
      </div>
    </div>
  )
}

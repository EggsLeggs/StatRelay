'use client'
import type React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Image from 'next/image'

import { Button } from '@/app/(frontend)/_components/ui/button'
import { Bot } from '@/payload-types'

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  bot: Bot
}

export function BotNav({ ...props }: SidebarNavProps) {
  const currentPath = usePathname()

  return (
    <div className="flex justify-between items-center p-4 border-b">
      <nav className="flex items-center gap-2">
        <Link href={`/dashboard/bot/${props.bot.id}`}>
          <Button
            variant={currentPath === `/dashboard/bot/${props.bot.id}` ? 'secondary' : 'ghost'}
            className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
            data-selected={currentPath === `/dashboard/bot/${props.bot.id}`}
          >
            Integrations
          </Button>
        </Link>
        <Link href={`/dashboard/bot/${props.bot.id}/api`}>
          <Button
            variant={currentPath === `/dashboard/bot/${props.bot.id}/api` ? 'secondary' : 'ghost'}
            className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
            data-selected={currentPath === `/dashboard/bot/${props.bot.id}/api`}
          >
            API
          </Button>
        </Link>
      </nav>
      {/* TODO make this a drop down where you can quickly change applications */}
      <div className="flex items-center gap-2">
        <Image
          src={props.bot.avatar || '/default-avatar.png'}
          alt="Bot Icon"
          width={36}
          height={36}
          className="rounded-full"
        />
        <p className="font-semibold text-lg">{props.bot.name}</p>
      </div>
    </div>
  )
}

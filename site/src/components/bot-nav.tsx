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
    <div
      className="flex justify-between items-center pt-4 pb-6 px-4 relative
    after:absolute after:bottom-0 after:left-0 after:w-full after:bg-[url(/dark-squiggle.svg)] after:h-10 after:bg-repeat-x
    "
    >
      <nav className="flex items-center gap-2">
        <Link href={`/dashboard/bot/${props.bot.id}`}>
          <Button
            variant={currentPath === `/dashboard/bot/${props.bot.id}` ? 'default' : 'ghost'}
            className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
            data-selected={currentPath === `/dashboard/bot/${props.bot.id}`}
          >
            Integrations
          </Button>
        </Link>
        <Link href={`/dashboard/bot/${props.bot.id}/api`}>
          <Button
            variant={currentPath === `/dashboard/bot/${props.bot.id}/api` ? 'default' : 'ghost'}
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

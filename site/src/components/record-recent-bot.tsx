'use client'

import { useEffect } from 'react'

import { recordRecentBot } from '@/lib/recent-bots'

type Props = {
  bot: {
    id: string
    name?: string | null
    avatar?: string | null
  }
}

export function RecordRecentBot({ bot }: Props) {
  useEffect(() => {
    recordRecentBot({
      id: bot.id,
      name: bot.name ?? 'Untitled bot',
      avatar: bot.avatar ?? null,
    })
  }, [bot.id, bot.name, bot.avatar])

  return null
}

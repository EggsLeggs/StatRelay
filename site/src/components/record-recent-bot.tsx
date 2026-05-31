'use client'

import { useEffect } from 'react'

import { useUserPreferences } from '@/providers/UserPreferences'

type Props = {
  bot: {
    id: string
    name?: string | null
    avatar?: string | null
  }
}

export function RecordRecentBot({ bot }: Props) {
  const { recordRecentBot } = useUserPreferences()

  useEffect(() => {
    recordRecentBot({
      id: bot.id,
      name: bot.name ?? 'Untitled bot',
      avatar: bot.avatar ?? null,
    })
  }, [bot.id, bot.name, bot.avatar, recordRecentBot])

  return null
}

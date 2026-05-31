'use client'

import { createContext, useContext, useEffect, useState } from 'react'

import type { Bot } from '@/payload/payload-types'

type BotContextValue = {
  bot: Bot
  setBot: (bot: Bot) => void
}

const BotContext = createContext<BotContextValue | null>(null)

export function BotProvider({ bot: initialBot, children }: { bot: Bot; children: React.ReactNode }) {
  const [bot, setBot] = useState(initialBot)

  useEffect(() => {
    setBot(initialBot)
  }, [initialBot])

  return <BotContext.Provider value={{ bot, setBot }}>{children}</BotContext.Provider>
}

export function useBot() {
  const value = useContext(BotContext)
  if (!value) {
    throw new Error('useBot must be used within BotProvider')
  }
  return value
}

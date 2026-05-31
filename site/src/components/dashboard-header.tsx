'use client'

import { Bot } from '@/payload/payload-types'
import { Pulse } from '@phosphor-icons/react/dist/csr/Pulse'
import { NewBotSheet } from './new-bot-sheet'

export const DashboardHeader = ({ bots }: { bots: Bot[] }) => {
  const activeBots = bots.length
  return (
    <div className="flex items-end justify-between gap-4 w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-medium">Configure</h1>
        <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
          <Pulse weight="fill" className="size-4" />
          {activeBots} active stat relays
        </p>
      </div>
      <NewBotSheet />
    </div>
  )
}

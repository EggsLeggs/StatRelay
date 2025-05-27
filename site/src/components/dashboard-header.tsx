'use client'

import { Bot } from '@/payload/payload-types'
import { Pulse } from '@phosphor-icons/react'
import { NewBotSheet } from './new-bot-sheet'

export const DashboardHeader = ({ bots }: { bots: Bot[] }) => {
  const activeBots = bots.length
  return (
    <div className="flex items-end gap-4 w-full">
      <div className="flex flex-col flex-1 gap-1">
        <h1 className="text-3xl font-medium">Configure</h1>
        <p className="text-muted-foreground flex items-center gap-1">
          <Pulse weight="bold" />
          {activeBots} active stat relays | See all relay statuses
        </p>
      </div>
      <NewBotSheet />
    </div>
  )
}

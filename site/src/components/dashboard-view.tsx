'use client'

import { useState } from 'react'

import { BotCard } from '@/components/bot-card'
import { DashboardEmptyState, DashboardPage } from '@/components/dashboard-page'
import { DashboardTabs } from '@/components/dashboard-tabs'
import { NewBotSheet } from '@/components/new-bot-sheet'
import { TooltipProvider } from '@/components/ui/tooltip'
import type { Bot } from '@/payload/payload-types'

type Tab = 'all' | 'active' | 'inactive'

type Props = {
  bots: Bot[]
}

function isBotActive(bot: Bot) {
  return bot.active !== false
}

function filterBots(bots: Bot[], tab: Tab) {
  if (tab === 'all') return bots
  if (tab === 'active') return bots.filter(isBotActive)
  return bots.filter((bot) => !isBotActive(bot))
}

const emptyMessages: Record<Tab, string> = {
  all: 'No bots yet.',
  active: 'No active bots.',
  inactive: 'No inactive bots.',
}

export function DashboardView({ bots }: Props) {
  const [modalOpen, setModalOpen] = useState(false)
  const [tab, setTab] = useState<Tab>('all')

  const visible = filterBots(bots, tab)

  return (
    <DashboardPage
      title="Bots"
      action={
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          + New
        </button>
      }
    >
      <DashboardTabs tabs={['all', 'active', 'inactive'] as const} value={tab} onChange={setTab} />

      {visible.length === 0 ? (
        <DashboardEmptyState
          message={emptyMessages[tab]}
          action={
            tab === 'all' || tab === 'active' ? (
              <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
                {tab === 'all' ? 'Add your first bot' : 'Add a bot'}
              </button>
            ) : undefined
          }
        />
      ) : (
        <TooltipProvider delayDuration={200}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((bot, index) => (
              <BotCard key={bot.id} bot={bot} priority={index === 0} />
            ))}
          </div>
        </TooltipProvider>
      )}

      <NewBotSheet open={modalOpen} onOpenChange={setModalOpen} />
    </DashboardPage>
  )
}

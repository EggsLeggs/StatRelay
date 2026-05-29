'use client'

import { BotConsoleHeader, type BotConsolePage } from '@/components/bot-console-header'
import { PatternedBackground } from '@/components/patterned-background'
import { cn } from '@/lib/utils'

export function BotConsole({
  children,
  page = 'connections',
}: {
  children: React.ReactNode
  page?: BotConsolePage
}) {
  const isConnections = page === 'connections'

  return (
    <div className="relative flex min-h-0 flex-1 flex-col text-foreground">
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <BotConsoleHeader page={page} />
        <main
          className={cn(
            'relative flex min-h-0 flex-1 flex-col',
            isConnections ? 'overflow-hidden' : 'overflow-y-auto px-6 py-6',
          )}
        >
          {!isConnections ? <PatternedBackground /> : null}
          <div className="relative z-10 flex min-h-0 flex-1 flex-col">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

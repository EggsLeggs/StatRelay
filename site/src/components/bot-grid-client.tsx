'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card, CardContent } from './ui/card'
import { Input } from './ui/input'
import Link from 'next/link'
import Image from 'next/image'
import { Bot } from '@/payload/payload-types'
import { X } from '@phosphor-icons/react/dist/csr/X'
import { Button } from './ui/button'
import { EmptyState } from './empty-state'
import { MagnifyingGlass } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'

interface BotGridClientProps {
  bots: Bot[]
}

export function BotGridClient({ bots }: BotGridClientProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  // Debounce search query with 300ms delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Filter bots based on debounced search query
  const filteredBots = useMemo(() => {
    if (!debouncedQuery.trim()) {
      return bots
    }

    const query = debouncedQuery.toLowerCase()
    return bots.filter(
      (bot) =>
        bot.name?.toLowerCase().includes(query) || bot.botId?.toLowerCase().includes(query),
    )
  }, [bots, debouncedQuery])

  const handleClearSearch = () => {
    setSearchQuery('')
    setDebouncedQuery('')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1 relative max-w-sm">
          <Input
            placeholder="Search bots..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-8"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-9 w-9"
              onClick={handleClearSearch}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Clear search</span>
            </Button>
          )}
        </div>
      </div>

      {filteredBots.length === 0 ? (
        <EmptyState
          icon={MagnifyingGlass}
          title="No bots found"
          description={
            debouncedQuery
              ? `No bots match "${debouncedQuery}". Try a different search term.`
              : 'Get started by adding your first Discord bot to track its stats.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredBots.map((bot) => (
            <BotCard bot={bot} key={bot.id} />
          ))}
        </div>
      )}
    </div>
  )
}

const BotCard = ({ bot }: { bot: Bot }) => {
  return (
    <Link href={`/dashboard/bot/${bot.id}`} className="group">
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardContent className="p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Image
                src={bot.avatar || '/default-avatar.png'}
                alt="Bot Icon"
                width={48}
                height={48}
                className="rounded-md"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{bot.name}</h3>
              <p className="text-xs text-muted-foreground truncate">ID: {bot.botId}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

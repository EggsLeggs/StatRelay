'use client'

import { useEffect, useState } from 'react'
import { Check, CircleCheck, CircleOff } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { useBot } from '@/components/bot-context'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const statusOptions = [
  { key: 'active' as const, label: 'Active' },
  { key: 'inactive' as const, label: 'Inactive' },
]

export function BotStatusToggle() {
  const { bot, setBot } = useBot()
  const router = useRouter()
  const isActive = bot.active !== false
  const [stateActive, setStateActive] = useState(isActive)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStateActive(bot.active !== false)
  }, [bot.active])

  async function handleSelect(nextActive: boolean) {
    if (updating || nextActive === stateActive) return

    const previous = stateActive
    setError(null)
    setStateActive(nextActive)
    setUpdating(true)

    try {
      const res = await fetch(`/api/bots/${bot.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: nextActive }),
      })

      if (!res.ok) {
        setStateActive(previous)
        let message = 'Failed to update bot status. Please try again.'
        try {
          const data = (await res.json()) as { message?: string; errors?: Array<{ message?: string }> }
          message = data.message ?? data.errors?.[0]?.message ?? message
        } catch {
          // keep default message
        }
        setError(message)
        return
      }

      const updated = await res.json()
      const doc = updated.doc ?? updated
      setBot({ ...bot, active: doc.active })
      router.refresh()
    } catch {
      setStateActive(previous)
      setError('Something went wrong. Please try again.')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" size="sm" disabled={updating}>
          {stateActive ? (
            <CircleCheck className="h-4 w-4" />
          ) : (
            <CircleOff className="h-4 w-4" />
          )}
          {stateActive ? 'Active' : 'Inactive'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-52 p-1" align="end">
        {statusOptions.map((option) => {
          const selected = option.key === 'active' ? stateActive : !stateActive
          return (
            <button
              key={option.key}
              type="button"
              disabled={updating}
              onClick={() => void handleSelect(option.key === 'active')}
              className={cn(
                'flex w-full items-center rounded-sm px-2 py-1.5 text-sm hover:bg-muted disabled:opacity-50',
                selected && 'bg-muted',
              )}
            >
              <Check className={cn('mr-2 h-4 w-4', selected ? 'opacity-100' : 'opacity-0')} />
              {option.label}
            </button>
          )
        })}
        {error ? <p className="px-2 py-1.5 text-xs text-destructive">{error}</p> : null}
      </PopoverContent>
    </Popover>
  )
}

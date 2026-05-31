'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Braces, ChevronRight, MoreHorizontal, Plug, Trash2 } from 'lucide-react'

import { useBot } from '@/components/bot-context'
import { BotStatusToggle } from '@/components/bot-status-toggle'
import { useUserPreferences } from '@/providers/UserPreferences'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

export type BotConsolePage = 'connections' | 'api'

export function BotConsoleHeader({ page = 'connections' }: { page?: BotConsolePage }) {
  const { bot } = useBot()
  const { removeRecentBot } = useUserPreferences()
  const router = useRouter()
  const basePath = `/dashboard/bot/${bot.id}`
  const [menuOpen, setMenuOpen] = useState(false)
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)

  function openRemoveDialog() {
    setDeleteError(null)
    setRemoveDialogOpen(true)
    setMenuOpen(false)
  }

  function closeRemoveDialog() {
    if (isRemoving) return
    setRemoveDialogOpen(false)
    setDeleteError(null)
  }

  async function confirmRemove() {
    setDeleteError(null)
    setIsRemoving(true)

    try {
      const res = await fetch(`/api/bots/${bot.id}`, { method: 'DELETE' })
      if (!res.ok) {
        setDeleteError('Failed to delete bot')
        return
      }
      removeRecentBot(bot.id)
      setRemoveDialogOpen(false)
      router.push('/dashboard')
      router.refresh()
    } catch {
      setDeleteError('Something went wrong. Please try again.')
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <>
      <header className="shrink-0 border-b border-border bg-background">
        <div className="flex items-center justify-between gap-3 px-6 py-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Image
              src={bot.avatar || '/default-avatar.png'}
              alt=""
              width={32}
              height={32}
              priority
              className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
            />
            <div className="min-w-0">
              {page === 'api' ? (
                <nav
                  aria-label="Breadcrumb"
                  className="flex min-w-0 items-center gap-1.5 text-sm"
                >
                  <Link
                    href={basePath}
                    className="truncate font-semibold text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {bot.name ?? 'Untitled bot'}
                  </Link>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="truncate font-semibold">API</span>
                </nav>
              ) : (
                <p className="truncate font-semibold">{bot.name ?? 'Untitled bot'}</p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {page === 'api' ? (
              <Button variant="secondary" size="sm" asChild>
                <Link href={basePath}>
                  <Plug className="h-4 w-4" />
                  Connections
                </Link>
              </Button>
            ) : (
              <Button variant="secondary" size="sm" asChild>
                <Link href={`${basePath}/api`}>
                  <Braces className="h-4 w-4" />
                  API
                </Link>
              </Button>
            )}
            <BotStatusToggle />
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Bot actions"
                  disabled={isRemoving}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto min-w-[10rem] p-1" align="end">
                <button
                  type="button"
                  disabled={isRemoving}
                  onClick={openRemoveDialog}
                  className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4 shrink-0" />
                  Remove bot
                </button>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </header>

      <AlertDialog
        open={removeDialogOpen}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            setRemoveDialogOpen(true)
          } else {
            closeRemoveDialog()
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove bot?</AlertDialogTitle>
            <AlertDialogDescription>
              {`Remove ${bot.name ?? 'this bot'} from StatRelay? This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError ? <p className="text-sm text-destructive">{deleteError}</p> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRemoving}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={isRemoving}
              onClick={() => void confirmRemove()}
            >
              {isRemoving ? 'Removing…' : 'Remove bot'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

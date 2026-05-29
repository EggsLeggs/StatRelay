'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Braces, ChevronRight, MoreHorizontal, Plug, Trash2 } from 'lucide-react'

import { useBot } from '@/components/bot-context'
import { BotStatusToggle } from '@/components/bot-status-toggle'
import { Button } from '@/components/ui/button'

export type BotConsolePage = 'connections' | 'api'

export function BotConsoleHeader({ page = 'connections' }: { page?: BotConsolePage }) {
  const { bot } = useBot()
  const router = useRouter()
  const basePath = `/dashboard/bot/${bot.id}`
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    if (menuOpen) document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [menuOpen])

  async function handleDelete() {
    const confirmed = window.confirm(
      `Remove ${bot.name ?? 'this bot'} from StatRelay? This cannot be undone.`,
    )
    if (!confirmed) return

    setDeleting(true)
    try {
      const res = await fetch(`/api/bots/${bot.id}`, { method: 'DELETE' })
      if (!res.ok) {
        window.alert('Failed to delete bot')
        return
      }
      router.push('/dashboard')
      router.refresh()
    } catch {
      window.alert('Something went wrong. Please try again.')
    } finally {
      setDeleting(false)
      setMenuOpen(false)
    }
  }

  return (
    <header className="shrink-0 border-b border-border bg-background">
      <div className="flex items-center justify-between gap-3 px-6 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Image
            src={bot.avatar || '/default-avatar.png'}
            alt=""
            width={32}
            height={32}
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
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label="Bot actions"
              aria-expanded={menuOpen}
              disabled={deleting}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-50 mt-1 min-w-[10rem] rounded-lg border border-border bg-popover py-1 shadow-lg">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete()}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4 shrink-0" />
                  {deleting ? 'Removing…' : 'Remove bot'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

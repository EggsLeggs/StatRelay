'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { LogOut, Pause, Play, User } from 'lucide-react'
import { useTheme } from 'next-themes'

import { useAuth } from '@/providers/Auth'
import { useConnectionAnimationsPaused } from '@/hooks/use-connection-animations-paused'
import { useUserPreferences } from '@/providers/UserPreferences'
import type { UserTheme } from '@/lib/user-preferences'
import { CookiePreferencesButton } from '@/components/cookie-preferences-button'

type Props = {
  userName: string
  userEmail: string
  userAvatar?: string | null
  collapsed?: boolean
}

const themes = [
  { id: 'system', label: 'System' },
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
] as const

export function UserMenu({ userName, userEmail, userAvatar, collapsed }: Props) {
  const { logout } = useAuth()
  const { theme } = useTheme()
  const { setThemePreference } = useUserPreferences()
  const [animationsPaused, setAnimationsPaused] = useConnectionAnimationsPaused()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => setMounted(true), [])

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={
          collapsed ? `User menu${userName ? `: ${userName}` : ''}` : undefined
        }
        className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-sidebar-accent ${
          collapsed ? 'justify-center' : ''
        }`}
      >
        {userAvatar ? (
          <Image
            src={userAvatar}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 rounded-full border border-sidebar-border object-cover"
          />
        ) : (
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
            <User className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        )}
        {!collapsed && <span className="truncate text-sidebar-foreground">{userName}</span>}
      </button>

      {open && (
        <div
          className={`absolute bottom-full z-50 mb-2 rounded-lg border border-border bg-popover py-1 shadow-lg ${
            collapsed ? 'left-0 w-48' : 'left-0 right-0 min-w-[12rem]'
          }`}
        >
          <div className="border-b border-border px-3 py-2">
            <p className="truncate text-sm font-medium text-popover-foreground">{userName}</p>
            <p className="truncate text-xs text-muted-foreground">{userEmail}</p>
          </div>
          <div className="p-1">
            <p className="px-3 py-2 text-xs text-muted-foreground">Theme</p>
            {themes.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setThemePreference(id as UserTheme)}
                className="flex w-full items-center rounded-[5px] px-3 py-2 text-left text-xs hover:bg-secondary"
              >
                <span
                  className={`mr-3 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground ${
                    mounted && theme === id ? 'visible' : 'invisible'
                  }`}
                />
                {label}
              </button>
            ))}
          </div>
          <div className="border-t border-border">
            <p className="px-3 py-2 text-xs text-muted-foreground">Preferences</p>
            <button
              type="button"
              onClick={() => setAnimationsPaused(!animationsPaused)}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-secondary"
            >
              {animationsPaused ? (
                <Play className="h-4 w-4 shrink-0" />
              ) : (
                <Pause className="h-4 w-4 shrink-0" />
              )}
              {animationsPaused ? 'Play animations' : 'Pause animations'}
            </button>
            <CookiePreferencesButton />
          </div>
          <div className="border-t border-border" />
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              void logout()
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-secondary"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  )
}

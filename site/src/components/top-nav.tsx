'use client'
import { usePathname } from 'next/navigation'
import { Button } from './ui/button'
import Link from 'next/link'
import React from 'react'
import Image from 'next/image'
import { useTheme } from 'next-themes'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './ui/dropdown-menu'

import type { Icon } from '@phosphor-icons/react/dist/lib/types'
import { Money } from '@phosphor-icons/react/dist/csr/Money'
import { House } from '@phosphor-icons/react/dist/csr/House'
import { Notepad } from '@phosphor-icons/react/dist/csr/Notepad'
import { SealQuestion } from '@phosphor-icons/react/dist/csr/SealQuestion'
import { Moon } from '@phosphor-icons/react/dist/csr/Moon'
import { Sun } from '@phosphor-icons/react/dist/csr/Sun'
import { useAuth } from '@/components/providers/Auth'

type NavItem = {
  title: string
  href: string
  icon: Icon
  disabled?: boolean
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: House,
  },
  {
    title: 'Logs',
    href: '/dashboard/logs',
    icon: Notepad,
  },
  {
    title: 'Billing',
    href: '/dashboard/billing',
    icon: Money,
  },
  {
    title: 'Request Integration',
    href: '/dashboard/integration-request',
    icon: SealQuestion,
  },
]

export function TopNav() {
  return (
    <header className="flex items-center justify-between mx-4 py-3 border-b border-foreground/75">
      <nav className="flex items-center gap-2">
        <Link
          className="items-center flex gap-2 px-2 hover:text-accent-foreground mr-4 min-h-9"
          href="/dashboard"
        >
          {/* TODO set min h & w */}
          <Image src="/logo-full.svg" alt="StatRelay Logo" height="190" width="190" />
        </Link>
        {navItems.map((item) =>
          item.disabled ? (
            <NavButton navItem={item} key={item.title} disabled />
          ) : (
            <Link key={item.title} href={item.href}>
              <NavButton navItem={item} />
            </Link>
          ),
        )}
      </nav>
      <UserButton />
    </header>
  )
}

const NavButton = ({ navItem, disabled = false }: { navItem: NavItem; disabled?: boolean }) => {
  const currentPath = usePathname() === navItem.href

  return (
    <Button className="h-full" variant={currentPath ? 'default' : 'ghost'} disabled={disabled}>
      <navItem.icon className="min-w-[20px]" weight={currentPath ? 'fill' : 'regular'} />
      <span>{navItem.title}</span>
    </Button>
  )
}

const UserButton = () => {
  const { user, logout } = useAuth()
  const { setTheme, theme } = useTheme()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="ml-auto group flex items-center transition-all duration-200 px-2"
          style={{ paddingRight: 8, paddingLeft: 8 }}
        >
          <span className="overflow-hidden max-w-0 group-hover:max-w-xs transition-all duration-200 whitespace-nowrap mr-2 text-sm">
            {user?.name || user?.email}
          </span>
          <span className="inline-flex items-center justify-center rounded-lg group-hover:rounded-[16px] bg-muted text-foreground w-8 h-8 text-base font-medium transition-all duration-200">
            {user?.avatar ? (
              <Image
                src={user.avatar}
                alt={user.name || user.email || 'User'}
                className="rounded-lg object-cover group-hover:rounded-[16px] transition-all duration-200"
                width={32}
                height={32}
              />
            ) : (
              (user?.name?.[0] || user?.email?.[0] || '?').toUpperCase()
            )}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? (
            <>
              <Sun className="mr-2 size-4" weight="regular" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="mr-2 size-4" weight="regular" />
              <span>Dark Mode</span>
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => logout()} variant="destructive">
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

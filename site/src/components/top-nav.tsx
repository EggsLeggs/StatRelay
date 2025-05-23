'use client'
import { usePathname } from 'next/navigation'
import { Button } from './ui/button'
import Link from 'next/link'
import React from 'react'

import type { Icon } from '@phosphor-icons/react/dist/lib/types'
import { Money } from '@phosphor-icons/react/dist/csr/Money'
import { House } from '@phosphor-icons/react/dist/csr/House'
import { Notepad } from '@phosphor-icons/react/dist/csr/Notepad'
import { SealQuestion } from '@phosphor-icons/react/dist/csr/SealQuestion'
import { Atom } from 'lucide-react'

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
    disabled: true,
  },
  {
    title: 'Request Integration',
    href: '/dashboard/integration-request',
    icon: SealQuestion,
  },
]

export function TopNav() {
  return (
    <div className="flex items-center justify-between px-4 py-5 border-b-3 border-border bg-secondary text-secondary-foreground">
      <div className="flex items-center gap-3">
        <Link
          className="items-center flex gap-2 px-4 hover:text-accent-foreground mr-12"
          href="/dashboard"
        >
          <Atom className="size-8" />
          <h1 className="text-3xl font-bold tracking-tight">StatRelay</h1>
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
      </div>
    </div>
  )
}

const NavButton = ({ navItem, disabled = false }: { navItem: NavItem; disabled?: boolean }) => {
  const currentPath = usePathname() === navItem.href

  return (
    <Button variant={currentPath ? 'default' : 'ghost'} size="lg" disabled={disabled}>
      <navItem.icon
        className="mr-1 min-h-[22px] min-w-[22px]"
        weight={currentPath ? 'fill' : 'regular'}
      />
      <span>{navItem.title}</span>
    </Button>
  )
}

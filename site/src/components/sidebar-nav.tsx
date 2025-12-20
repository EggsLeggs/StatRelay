'use client'
import type React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { Atom } from '@phosphor-icons/react/dist/csr/Atom'
import { BookOpen } from '@phosphor-icons/react/dist/csr/BookOpen'
import { Robot } from '@phosphor-icons/react/dist/csr/Robot'
import { List } from '@phosphor-icons/react/dist/csr/List'
import { ArrowSquareOut } from '@phosphor-icons/react/dist/csr/ArrowSquareOut'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  items: {
    href: string
    title: string
    count?: number
  }[]
}

export function SidebarNav({ className, ...props }: SidebarNavProps) {
  const currentPath = usePathname()

  const [botCount, setBotCount] = useState<number>(0)

  useEffect(() => {
    fetch('/api/bots/count', {
      method: 'GET',
      cache: 'no-store',
    })
      .then((res) => res.json())
      .then((data) => setBotCount(data.totalDocs))
      .catch(() => setBotCount(0))
  }, [])

  return (
    <nav className={cn('flex space-y-1 lg:space-y-2 flex-col', className)} {...props}>
      <div className="px-3 py-2">
        <Link className="items-center flex gap-2 mb-6 px-4 hover:text-orange-500" href="/dashboard">
          <Atom className="h-6 w-6" weight="regular" />
          <h2 className="text-lg font-bold tracking-tight">StatRelay</h2>
        </Link>
        <div className="space-y-1">
          <Link href="/dashboard">
            <Button
              variant={currentPath === '/dashboard' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/dashboard'}
            >
              <Robot className="mr-2 h-4 w-4" weight="regular" />
              Configure
              {botCount ? <span className="ml-auto text-muted-foreground">{botCount}</span> : null}
            </Button>
          </Link>
          <Link href="/dashboard/logs">
            <Button
              variant={currentPath === '/dashboard/logs' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/dashboard/logs'}
            >
              <List className="mr-2 h-4 w-4" weight="regular" />
              Logs
            </Button>
          </Link>
          <Link href="/docs" target="_blank">
            <Button
              variant={currentPath === '/docs' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/docs'}
            >
              <BookOpen className="mr-2 h-4 w-4" weight="regular" />
              Docs
              <ArrowSquareOut className="ml-auto h-4 w-4 text-secondary-foreground/30" weight="regular" />
            </Button>
          </Link>
        </div>
      </div>
      <div className="px-3 py-2">
        <h2 className="mb-2 px-4 text-md font-semibold tracking-tight">SETTINGS</h2>
        <div className="space-y-1">
          <Link href="/dashboard/billing">
            <Button
              variant={currentPath === '/dashboard/billing' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/dashboard/billing'}
            >
              Billing
            </Button>
          </Link>
          <Link href="/dashboard/integration-request">
            <Button
              variant={currentPath === '/dashboard/integration-request' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/dashboard/integration-request'}
            >
              Integration Request
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  )
}

'use client'
import type React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { BookOpen, Bot, Logs, SquareArrowOutUpRight } from 'lucide-react'

import { cn } from '@/app/(frontend)/_lib/utils'
import { Button } from '@/app/(frontend)/_components/ui/button'

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  items: {
    href: string
    title: string
    count?: number
  }[]
}

export function SidebarNav({ className, items, ...props }: SidebarNavProps) {
  const currentPath = usePathname()

  return (
    <nav className={cn('flex space-y-1 lg:space-y-2 flex-col', className)} {...props}>
      <div className="px-3 py-2">
        <h2 className="mb-6 px-4 text-lg font-bold tracking-tight">StatRelay</h2>
        <div className="space-y-1">
          <Link href="/dashboard">
            <Button
              variant={currentPath === '/dashboard' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/dashboard'}
            >
              <Bot className="mr-2 h-4 w-4" />
              Configure
              <span className="ml-auto text-muted-foreground">20</span>
            </Button>
          </Link>
          <Link href="/dashboard/logs">
            <Button
              variant={currentPath === '/dashboard/logs' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/dashboard/logs'}
            >
              <Logs className="mr-2 h-4 w-4" />
              Logs
            </Button>
          </Link>
          <Link href="/docs" target="_blank">
            <Button
              variant={currentPath === '/docs' ? 'secondary' : 'ghost'}
              className="w-full justify-start data-[selected=false]:text-secondary-foreground/50"
              data-selected={currentPath === '/docs'}
            >
              <BookOpen className="mr-2 h-4 w-4" />
              Docs
              <SquareArrowOutUpRight className="ml-auto h-4 w-4 text-secondary-foreground/30" />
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

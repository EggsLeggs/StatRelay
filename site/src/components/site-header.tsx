import Link from 'next/link'
import { Atom } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { getRequestUser } from '@/lib/site-content'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
}

export async function SiteHeader({ className }: Props) {
  const user = await getRequestUser()

  return (
    <header
      className={cn('border-b border-border/60 bg-background/80 backdrop-blur-sm', className)}
    >
      <div className="site-container flex h-14 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-bold tracking-tight text-foreground"
        >
          <Atom className="h-5 w-5" />
          StatRelay
        </Link>
        <Button asChild variant="outline" size="sm">
          <Link href={user ? '/dashboard' : '/login'}>{user ? 'Dashboard' : 'Sign in'}</Link>
        </Button>
      </div>
    </header>
  )
}

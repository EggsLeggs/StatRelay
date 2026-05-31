import Link from 'next/link'
import { Atom } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { getRequestUser } from '@/lib/site-content'

type Props = {
  children: React.ReactNode
}

export async function LegalPageShell({ children }: Props) {
  const user = await getRequestUser()

  return (
    <div className="flex min-h-dvh flex-col bg-muted/40 text-foreground">
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[800px] items-center justify-between px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-bold tracking-tight text-foreground"
          >
            <Atom className="h-5 w-5" />
            StatRelay
          </Link>
          <Button asChild variant="outline" size="sm">
            <Link href={user ? '/dashboard' : '/login'}>
              {user ? 'Dashboard' : 'Sign in'}
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto w-full max-w-[800px] px-6 py-12 md:py-16">{children}</div>
      </main>

      <footer className="border-t border-border/60 bg-background/80 py-8">
        <div className="mx-auto flex max-w-[800px] flex-col items-center gap-4 px-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p>&copy; 2026 StatRelay. All rights reserved.</p>
          <nav className="flex gap-4">
            <Link href="/terms" className="hover:text-foreground hover:underline">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-foreground hover:underline">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}

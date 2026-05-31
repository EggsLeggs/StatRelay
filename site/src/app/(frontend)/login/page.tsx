'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Atom } from 'lucide-react'

import { PatternedBackground } from '@/components/patterned-background'
import { Button } from '@/components/ui/button'
import { getLoginMessage } from '@/lib/login-messages'
import { useAuth } from '@/providers/Auth'

function LoginContent() {
  const searchParams = useSearchParams()
  const { title, description } = getLoginMessage(searchParams.get('reason'))
  const redirect = searchParams.get('redirect')

  const { login } = useAuth()

  return (
    <div className="flex w-full max-w-md flex-col items-center">
      <h1 className="mb-6 flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
        <Atom className="h-5 w-5" />
        StatRelay
      </h1>
      <p className="mb-10 text-center text-3xl font-bold tracking-tight text-balance text-foreground">
        Sign in to your account to manage your bots
      </p>
      <div className="w-full rounded-lg border border-border bg-card/80 px-4 py-8 sm:max-w-md lg:px-10">
        <div className="flex flex-col gap-6">
          {title || description ? (
            <div className="space-y-1 text-center">
              {title && <p className="text-xl font-semibold text-foreground">{title}</p>}
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
          ) : null}
          <Button
            className="w-full rounded-lg bg-[#5865F2] text-white hover:bg-[#4752c4] hover:text-white hover:opacity-90"
            onClick={() => login(redirect)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 127.14 96.36"
              className="mr-2 h-5 w-5"
              fill="#ffffff"
            >
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
            </svg>
            Continue with Discord
          </Button>
          <p className="text-center text-xs text-balance text-muted-foreground">
            By continuing, you agree to our{' '}
            <Link
              href="/terms"
              className="whitespace-nowrap underline text-foreground underline-offset-4"
            >
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href="/privacy"
              className="whitespace-nowrap underline text-foreground underline-offset-4"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div className="relative z-10 flex flex-1 flex-col items-center justify-start px-4 pt-20 sm:justify-center sm:pt-0">
        <Suspense
          fallback={<p className="text-center text-sm text-muted-foreground">Loading…</p>}
        >
          <LoginContent />
        </Suspense>
      </div>
      <footer className="relative z-10 w-full border-t border-border/50 py-4">
        <div className="flex w-full flex-col items-center gap-4 px-6 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <p className="text-center">&copy; 2026 StatRelay. All rights reserved.</p>
          <nav className="flex gap-4">
            <Link href="/terms" className="hover:underline">
              Terms
            </Link>
            <Link href="/privacy" className="hover:underline">
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
      <PatternedBackground className="opacity-50" />
    </main>
  )
}

'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect } from 'react'

import { rest } from '@/providers/Auth/rest'

function AuthCompleteContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawNext = searchParams.get('next') ?? '/dashboard'
  const next =
    rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard'

  useEffect(() => {
    void (async () => {
      try {
        const user = await rest(
          `/api/users/me`,
          {},
          {
            method: 'GET',
          },
        )
        if (user) {
          router.replace(next)
          return
        }
      } catch {
        // fall through to login
      }
      router.replace('/login?reason=auth_failed')
    })()
  }, [next, router])

  return (
    <p className="text-center text-sm text-muted-foreground">Signing you in…</p>
  )
}

export default function AuthCompletePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <Suspense
        fallback={<p className="text-center text-sm text-muted-foreground">Loading…</p>}
      >
        <AuthCompleteContent />
      </Suspense>
    </main>
  )
}

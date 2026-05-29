'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { createBotConnection } from '@/actions/botConnections'
import { IntegrationSupportedStats } from '@/components/integration-supported-stats'
import { Media } from '@/components/media/media'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { CatalogIntegration } from '@/components/bot-integrations-view'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  botId: string
  availableIntegrations: CatalogIntegration[]
}

export function AddBotConnectionSheet({
  open,
  onOpenChange,
  botId,
  availableIntegrations,
}: Props) {
  const router = useRouter()
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleConnect(integrationId: string) {
    setError(null)
    setPendingId(integrationId)
    startTransition(async () => {
      const result = await createBotConnection(botId, integrationId)
      setPendingId(null)
      if (result.error) {
        setError(result.error)
        return
      }
      onOpenChange(false)
      router.refresh()
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Add connection</SheetTitle>
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4">
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {availableIntegrations.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                All supported integrations are already connected.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {availableIntegrations.map((integration) => (
                <li
                  key={integration.id}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
                      style={{ backgroundColor: integration.branding.logoBackgroundColor }}
                    >
                      <Media
                        imgClassName="object-cover"
                        className="h-2/3 w-2/3"
                        resource={integration.branding.logo}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{integration.displayName}</p>
                    </div>
                    <button
                      type="button"
                      className="btn-primary shrink-0 px-3 py-1.5 text-xs"
                      disabled={isPending}
                      onClick={() => handleConnect(integration.id)}
                    >
                      {pendingId === integration.id ? 'Connecting…' : 'Connect'}
                    </button>
                  </div>
                  <IntegrationSupportedStats integration={integration} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="shrink-0 border-t border-border px-4 py-4">
          <p className="mb-3 text-xs text-muted-foreground">
            Don&apos;t see the platform you need?
          </p>
          <Link
            href="/dashboard/integration-request"
            className="btn-primary inline-flex w-full justify-center"
            onClick={() => onOpenChange(false)}
          >
            Request integration
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}

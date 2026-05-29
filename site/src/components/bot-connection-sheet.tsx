'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

import { deleteBotConnection, updateBotConnection } from '@/actions/botConnections'
import { IntegrationSupportedStats } from '@/components/integration-supported-stats'
import { Media } from '@/components/media/media'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { BotConnectionForFlow } from '@/components/bot-integrations-view'
import type { SupportedConnection } from '@/payload/payload-types'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  connection: BotConnectionForFlow | null
}

function resolveIntegration(
  integration: BotConnectionForFlow['integration'],
): SupportedConnection | null {
  if (typeof integration === 'object' && integration !== null && 'displayName' in integration) {
    return integration
  }
  return null
}

export function BotConnectionSheet({ open, onOpenChange, connection }: Props) {
  const router = useRouter()
  const [enabled, setEnabled] = useState(true)
  const [apiToken, setApiToken] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const integration = connection ? resolveIntegration(connection.integration) : null

  useEffect(() => {
    if (!connection) return
    setEnabled(connection.enabled !== false)
    setApiToken(connection.apiToken ?? '')
    setError(null)
  }, [connection])

  function handleSave() {
    if (!connection) return

    setError(null)
    startTransition(async () => {
      const result = await updateBotConnection(connection.id, {
        enabled,
        apiToken: apiToken.trim() || null,
      })
      if (result.error) {
        setError(result.error)
        return
      }
      onOpenChange(false)
      router.refresh()
    })
  }

  function handleRemove() {
    if (!connection || !integration) return

    const confirmed = window.confirm(
      `Remove ${integration.displayName} from this bot? This cannot be undone.`,
    )
    if (!confirmed) return

    setError(null)
    startTransition(async () => {
      const result = await deleteBotConnection(connection.id)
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
          <SheetTitle>Connection settings</SheetTitle>
        </SheetHeader>

        {connection && integration ? (
          <>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: integration.branding.logoBackgroundColor }}
                >
                  <Media
                    imgClassName="object-cover"
                    className="h-2/3 w-2/3"
                    resource={integration.branding.logo}
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{integration.displayName}</p>
                  <p className="text-xs text-muted-foreground">Configured connection</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Supported stats</Label>
                <p className="text-xs text-muted-foreground">
                  Stats this integration accepts via the API.
                </p>
                <IntegrationSupportedStats integration={integration} />
              </div>

              <div className="space-y-3">
                <Label>Status</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={enabled ? 'default' : 'outline'}
                    size="sm"
                    disabled={isPending}
                    onClick={() => setEnabled(true)}
                  >
                    Active
                  </Button>
                  <Button
                    type="button"
                    variant={!enabled ? 'default' : 'outline'}
                    size="sm"
                    disabled={isPending}
                    onClick={() => setEnabled(false)}
                  >
                    Inactive
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Inactive connections stay configured but won&apos;t relay stats.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="connection-api-token">API token</Label>
                <Input
                  id="connection-api-token"
                  type="password"
                  autoComplete="off"
                  placeholder="Token or credentials for this platform"
                  value={apiToken}
                  disabled={isPending}
                  onChange={(e) => setApiToken(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Required by {integration.displayName} to post stats on your bot&apos;s behalf.
                </p>
              </div>

              {error ? <p className="text-sm text-destructive">{error}</p> : null}
            </div>

            <div className="flex shrink-0 flex-col gap-2 border-t border-border px-4 py-4">
              <Button type="button" disabled={isPending} onClick={handleSave}>
                {isPending ? 'Saving…' : 'Save changes'}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                className="text-destructive hover:text-destructive"
                onClick={handleRemove}
              >
                <Trash2 className="h-4 w-4" />
                Remove connection
              </Button>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}

'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

import { deleteBotConnection, updateBotConnection } from '@/actions/botConnections'
import { IntegrationSupportedStats } from '@/components/integration-supported-stats'
import { Media } from '@/components/media/media'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import type { BotConnectionForFlow } from '@/components/bot-integrations-view'
import { MASKED_CONNECTION_AUTH_TOKEN_DISPLAY } from '@/lib/bot-auth-token'
import type { SupportedConnection } from '@/payload/payload-types'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  connection: BotConnectionForFlow | null
}

type RemoveTarget = {
  id: string
  displayName: string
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
  const [isEditingToken, setIsEditingToken] = useState(false)
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<RemoveTarget | null>(null)
  const [removeError, setRemoveError] = useState<string | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const integration = connection ? resolveIntegration(connection.integration) : null
  const hasStoredToken = Boolean(connection?.apiToken?.trim())
  const connectionId = connection?.id
  const showTokenInput = !hasStoredToken || isEditingToken
  const canSaveToken = apiToken.trim().length > 0

  useEffect(() => {
    if (!connectionId) return
    setEnabled(connection.enabled !== false)
    setApiToken('')
    setIsEditingToken(false)
    setError(null)
  }, [connection, connectionId])

  function saveStatus(nextEnabled: boolean) {
    if (!connection) return
    const currentEnabled = connection.enabled !== false
    if (nextEnabled === currentEnabled) return

    setEnabled(nextEnabled)
    setError(null)
    startTransition(async () => {
      const result = await updateBotConnection(connection.id, { enabled: nextEnabled })
      if (result.error) {
        setError(result.error)
        setEnabled(currentEnabled)
        return
      }
      router.refresh()
    })
  }

  function handleReplaceToken() {
    setApiToken('')
    setIsEditingToken(true)
    setError(null)
  }

  function handleSaveToken() {
    if (!connection || !canSaveToken) return

    setError(null)
    startTransition(async () => {
      const result = await updateBotConnection(connection.id, {
        apiToken: apiToken.trim(),
      })
      if (result.error) {
        setError(result.error)
        return
      }
      setApiToken('')
      setIsEditingToken(false)
      router.refresh()
    })
  }

  function openRemoveDialog() {
    if (!connection || !integration) return
    setRemoveError(null)
    setRemoveTarget({ id: connection.id, displayName: integration.displayName })
    setRemoveDialogOpen(true)
  }

  function closeRemoveDialog() {
    if (isRemoving) return
    setRemoveDialogOpen(false)
    setRemoveTarget(null)
    setRemoveError(null)
  }

  async function confirmRemove() {
    if (!removeTarget) return

    setRemoveError(null)
    setIsRemoving(true)

    try {
      const result = await deleteBotConnection(removeTarget.id)
      if (result.error) {
        setRemoveError(result.error)
        return
      }

      setRemoveDialogOpen(false)
      setRemoveTarget(null)
      onOpenChange(false)
      router.refresh()
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="flex w-full flex-col sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Connection settings</SheetTitle>
          </SheetHeader>

          {connection && integration ? (
            <>
              <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto px-4 pb-4">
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
                    {connection.apiToken?.trim() ? (
                      <a
                        href={integration.branding.pageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate text-xs text-primary underline hover:no-underline"
                      >
                        {integration.branding.pageUrl}
                      </a>
                    ) : (
                      <p className="text-xs text-muted-foreground">Unconfigured connection</p>
                    )}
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
                      disabled={isPending || isRemoving}
                      onClick={() => saveStatus(true)}
                    >
                      Active
                    </Button>
                    <Button
                      type="button"
                      variant={!enabled ? 'default' : 'outline'}
                      size="sm"
                      disabled={isPending || isRemoving}
                      onClick={() => saveStatus(false)}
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
                  <div className="flex gap-2">
                    {showTokenInput ? (
                      <Input
                        id="connection-api-token"
                        type="password"
                        autoComplete="off"
                        placeholder="Token or credentials for this platform"
                        value={apiToken}
                        disabled={isPending || isRemoving}
                        onChange={(e) => setApiToken(e.target.value)}
                      />
                    ) : (
                      <Input
                        id="connection-api-token"
                        readOnly
                        value={MASKED_CONNECTION_AUTH_TOKEN_DISPLAY}
                        className="font-mono text-xs text-muted-foreground"
                      />
                    )}
                    {hasStoredToken && !isEditingToken ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        disabled={isPending || isRemoving}
                        onClick={handleReplaceToken}
                      >
                        Replace
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        className="shrink-0"
                        disabled={isPending || isRemoving || !canSaveToken}
                        onClick={handleSaveToken}
                      >
                        {isPending ? 'Saving…' : 'Save'}
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {hasStoredToken && !isEditingToken
                      ? 'A token is configured for this connection.'
                      : `Required by ${integration.displayName} to post stats on your bot's behalf.`}
                  </p>
                </div>

                {error ? <p className="text-sm text-destructive">{error}</p> : null}
              </div>

              <div className="shrink-0 border-t border-border px-4 py-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending || isRemoving}
                  className="w-full text-destructive hover:text-destructive"
                  onClick={openRemoveDialog}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove connection
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={removeDialogOpen}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            setRemoveDialogOpen(true)
          } else {
            closeRemoveDialog()
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove connection?</AlertDialogTitle>
            <AlertDialogDescription>
              {removeTarget
                ? `Remove ${removeTarget.displayName} from this bot? This cannot be undone.`
                : 'Remove this connection? This cannot be undone.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {removeError ? <p className="text-sm text-destructive">{removeError}</p> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isRemoving}>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={isRemoving || !removeTarget}
              onClick={() => void confirmRemove()}
            >
              {isRemoving ? 'Removing…' : 'Remove connection'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

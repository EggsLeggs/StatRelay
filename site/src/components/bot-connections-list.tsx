'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Media } from './media/media'
import type { Bot, SupportedConnection } from '@/payload/payload-types'
import { Plugs } from '@phosphor-icons/react/dist/csr/Plugs'
import { EmptyState } from './empty-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { removeConnection } from '@/actions/removeConnection'
import { Trash } from '@phosphor-icons/react/dist/csr/Trash'

type BotConnection = NonNullable<Bot['connections']>[number]

interface BotConnectionsListProps {
  connections: BotConnection[]
  botId: string
  isEditable: boolean
}

interface PendingRemoval {
  id: string
  name: string
}

function maskToken(token: string): string {
  if (token.length <= 8) {
    return '••••••••'
  }
  const first4 = token.slice(0, 4)
  const last4 = token.slice(-4)
  return `${first4}...${last4}`
}

export function BotConnectionsList({ connections, botId, isEditable }: BotConnectionsListProps) {
  const router = useRouter()
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleRemoveClick = (supportedConnectionId: string, displayName: string) => {
    setPendingRemoval({ id: supportedConnectionId, name: displayName })
    setError(null)
    setConfirmDialogOpen(true)
  }

  const handleCancelRemove = () => {
    setConfirmDialogOpen(false)
    setPendingRemoval(null)
    setError(null)
  }

  const confirmRemove = () => {
    if (!pendingRemoval) return

    setRemovingId(pendingRemoval.id)
    setError(null)

    const formData = new FormData()
    formData.append('botId', botId)
    formData.append('supportedConnectionId', pendingRemoval.id)

    startTransition(async () => {
      const result = await removeConnection({ error: null, message: null }, formData)

      if (result.error) {
        setError(result.error)
        setRemovingId(null)
      } else {
        // Success - close dialog and refresh data
        setConfirmDialogOpen(false)
        setPendingRemoval(null)
        setRemovingId(null)
        router.refresh()
      }
    })
  }

  if (!connections || connections.length === 0) {
    return (
      <EmptyState
        icon={Plugs}
        title="No connections yet"
        description="Connect your bot to listing sites to automatically post stats."
      />
    )
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {connections.map((connection) => {
          const supportedConnection = connection.supportedConnection as SupportedConnection
          const hasToken = Boolean(connection.connectionAuthToken)
          const connectionId =
            typeof connection.supportedConnection === 'string'
              ? connection.supportedConnection
              : supportedConnection.id
          const isRemoving = removingId === connectionId && isPending

          return (
            <div key={connection.id} className="flex items-center gap-3 rounded-lg border p-4">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white relative"
                style={{ backgroundColor: supportedConnection.branding?.logoBackgroundColor }}
              >
                {supportedConnection.branding?.logo && (
                  <Media
                    imgClassName="object-cover"
                    className="w-3/4 h-3/4"
                    priority
                    resource={supportedConnection.branding.logo}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium truncate">{supportedConnection.displayName}</h4>
                  <Badge variant={hasToken ? 'success' : 'muted'}>
                    {hasToken ? 'Active' : 'No Token'}
                  </Badge>
                </div>
                {connection.connectionAuthToken && (
                  <p className="text-sm text-muted-foreground font-mono">
                    {maskToken(connection.connectionAuthToken)}
                  </p>
                )}
                {!connection.connectionAuthToken && supportedConnection.branding?.pageUrl && (
                  <a
                    href={supportedConnection.branding.pageUrl}
                    className="text-sm text-muted-foreground underline hover:text-primary"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {supportedConnection.branding.pageUrl}
                  </a>
                )}
              </div>
              {isEditable && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveClick(connectionId, supportedConnection.displayName)}
                  disabled={isRemoving}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash className="h-4 w-4" weight="regular" />
                  <span className="sr-only">Remove connection</span>
                </Button>
              )}
            </div>
          )
        })}
      </div>

      <Dialog open={confirmDialogOpen} onOpenChange={(open) => !isPending && setConfirmDialogOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Connection</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove the connection to {pendingRemoval?.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <Card className="border-destructive bg-destructive/10 p-4">
              <CardTitle className="text-sm font-medium text-destructive">Error</CardTitle>
              <CardDescription className="text-sm text-destructive">{error}</CardDescription>
            </Card>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCancelRemove} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmRemove} disabled={isPending}>
              {isPending ? 'Removing...' : 'Remove'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

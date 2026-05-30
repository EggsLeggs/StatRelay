'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronRight, Trash2, X } from 'lucide-react'
import { format } from 'date-fns'

import { deleteIntegrationRequest } from '@/actions/requestIntegration'
import { IntegrationRequestAdminEdit } from '@/components/integration-request-admin-edit'
import { IntegrationRequestTimeline } from '@/components/integration-request-timeline'
import { IntegrationStatusBadge } from '@/components/status-badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  getIntegrationRequestTimeline,
  getLatestStatusMessage,
} from '@/lib/integration-request-audit'
import type { ConnectionRequest } from '@/payload/payload-types'

type Props = {
  request: ConnectionRequest
  currentUserId: string
  isAdmin: boolean
  referenceTime: number
}

function getRequesterName(createdBy: ConnectionRequest['createdBy']): string {
  if (!createdBy) return 'Unknown'
  if (typeof createdBy === 'string') return createdBy
  return createdBy.name ?? createdBy.email ?? 'Unknown'
}

export function IntegrationRequestDetailView({
  request,
  currentUserId,
  isAdmin,
  referenceTime,
}: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const createdById =
    typeof request.createdBy === 'string' ? request.createdBy : request.createdBy?.id
  const isOwn = createdById === currentUserId
  const canDelete = isAdmin || (isOwn && request.status === 'pending')
  const showRequester = Boolean(request.createdBy)

  const timeline = getIntegrationRequestTimeline(request)
  const latestStatusMessage = getLatestStatusMessage(timeline)

  function handleDelete() {
    setDeleteError(null)
    startTransition(async () => {
      const result = await deleteIntegrationRequest(request.id)
      if (result.error) {
        setDeleteError(result.error)
        return
      }
      router.push('/dashboard/integration-request')
      router.refresh()
    })
  }

  return (
    <div className="flex min-h-0 flex-1 text-foreground">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-6 py-3">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-1 items-center gap-1.5 text-sm"
          >
            <Link
              href="/dashboard/integration-request"
              className="truncate font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Integration request
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="truncate font-semibold">{request.connectionName}</span>
          </nav>
          <Link
            href="/dashboard/integration-request"
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <X className="h-4 w-4" aria-hidden />
          </Link>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-6 py-8">
            <h1 className="mb-8 text-2xl font-semibold tracking-tight">{request.connectionName}</h1>

            <p className="mb-8 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {request.requestDescription}
            </p>

            {latestStatusMessage ? (
              <div className="mb-8">
                <p className="mb-1 text-sm font-medium">Most recent update</p>
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {latestStatusMessage}
                </p>
              </div>
            ) : null}

            <div className="mb-8 border-t border-border" />

            <section>
              <h2 className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Activity
              </h2>
              <IntegrationRequestTimeline events={timeline} referenceTime={referenceTime} />
            </section>
          </div>
        </main>
      </div>

      <aside className="flex w-72 min-h-0 shrink-0 flex-col overflow-y-auto border-l border-border px-5 py-6">
        <p className="mb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Properties
        </p>

        <dl className="space-y-4 text-sm">
          <div>
            <dt className="mb-1 text-xs text-muted-foreground">Status</dt>
            <dd>
              <IntegrationStatusBadge status={request.status} />
            </dd>
          </div>
          {request.siteUrl ? (
            <div>
              <dt className="mb-1 text-xs text-muted-foreground">Site URL</dt>
              <dd>
                <a
                  href={request.siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline hover:no-underline break-all"
                >
                  {request.siteUrl}
                </a>
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="mb-1 text-xs text-muted-foreground">Request ID</dt>
            <dd className="font-mono text-xs break-all">{request.id}</dd>
          </div>
          {showRequester ? (
            <div>
              <dt className="mb-1 text-xs text-muted-foreground">Requested by</dt>
              <dd>
                {getRequesterName(request.createdBy)}
                {isOwn ? <span className="text-muted-foreground"> (you)</span> : null}
              </dd>
            </div>
          ) : null}
          <div>
            <dt className="mb-1 text-xs text-muted-foreground">Created</dt>
            <dd className="font-mono text-xs">
              {format(new Date(request.createdAt), 'PPpp')}
            </dd>
          </div>
          <div>
            <dt className="mb-1 text-xs text-muted-foreground">Updated</dt>
            <dd className="font-mono text-xs">
              {format(new Date(request.updatedAt), 'PPpp')}
            </dd>
          </div>
        </dl>

        {(isAdmin || canDelete) ? (
          <div className="mt-6 space-y-2 border-t border-border pt-6">
            {isAdmin ? <IntegrationRequestAdminEdit request={request} /> : null}
            {canDelete ? (
              <>
                {deleteError ? <p className="text-xs text-destructive">{deleteError}</p> : null}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" className="w-full" disabled={isPending}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete request
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete integration request?</AlertDialogTitle>
                      <AlertDialogDescription>
                        {isAdmin && !isOwn
                          ? `This will permanently delete the integration request for "${request.connectionName}". This action cannot be undone.`
                          : `This will permanently delete your pending request for "${request.connectionName}". This action cannot be undone.`}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} disabled={isPending}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            ) : null}
          </div>
        ) : null}
      </aside>
    </div>
  )
}

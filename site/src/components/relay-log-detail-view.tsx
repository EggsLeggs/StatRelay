'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ChevronRight, X } from 'lucide-react'

import { IntegrationBrandIcon } from '@/components/integration-brand-icon'
import { LogTimeline } from '@/components/log-timeline'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  getRelayLogBotName,
  getRelayTimelineProgress,
  isRelayLogInProgress,
} from '@/lib/relay-log-timeline'
import { cn } from '@/lib/utils'
import type { IntegrationBrandingByName } from '@/lib/relay-logs'
import type { RelayLog } from '@/payload/payload-types'

type Props = {
  relayLog: RelayLog
  integrationBrandingByName: IntegrationBrandingByName
}

function statusLabel(status: RelayLog['status']) {
  switch (status) {
    case 'received':
      return 'Received'
    case 'processing':
      return 'Processing'
    case 'completed':
      return 'Completed'
    case 'partial_failure':
      return 'Partial failure'
    case 'failed':
      return 'Failed'
    case 'rejected':
      return 'Rejected'
    default:
      return status
  }
}

function connectionStatusLabel(status: string | null | undefined) {
  switch (status) {
    case 'pending':
      return 'Pending'
    case 'sending':
      return 'Sending'
    case 'confirmed':
      return 'Confirmed'
    case 'failed':
      return 'Failed'
    case 'skipped':
      return 'Skipped'
    default:
      return status ?? 'Unknown'
  }
}

function ConnectionStatusBadge({
  status,
}: {
  status: string | null | undefined
}) {
  const variant =
    status === 'confirmed'
      ? 'default'
      : status === 'failed'
        ? 'destructive'
        : status === 'skipped'
          ? 'secondary'
          : 'outline'

  return <Badge variant={variant}>{connectionStatusLabel(status)}</Badge>
}

export function RelayLogDetailView({ relayLog, integrationBrandingByName }: Props) {
  const router = useRouter()
  const progress = getRelayTimelineProgress(relayLog)
  const inProgress = isRelayLogInProgress(relayLog)

  useEffect(() => {
    if (!inProgress) return

    const interval = window.setInterval(() => {
      router.refresh()
    }, 3000)

    return () => window.clearInterval(interval)
  }, [inProgress, router])

  return (
    <div className="flex min-h-0 flex-1 text-foreground">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-6 py-3">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-1 items-center gap-1.5 text-sm"
          >
            <Link
              href="/dashboard/logs"
              className="truncate font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Logs
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="truncate font-semibold">{relayLog.id.slice(-6).toUpperCase()}</span>
          </nav>
          <Link
            href="/dashboard/logs"
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <X className="h-4 w-4" aria-hidden />
          </Link>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto max-w-4xl space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  {getRelayLogBotName(relayLog)}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Received {format(new Date(relayLog.receivedAt), 'MMM d, yyyy h:mm a')}
                </p>
              </div>
              <Badge
                variant={
                  relayLog.status === 'failed' || relayLog.status === 'rejected'
                    ? 'destructive'
                    : relayLog.status === 'partial_failure'
                      ? 'outline'
                      : 'secondary'
                }
                className={cn(
                  relayLog.status === 'partial_failure' &&
                    'border-yellow-500 text-yellow-700 dark:text-yellow-400',
                )}
              >
                {statusLabel(relayLog.status)}
              </Badge>
            </div>

            {relayLog.rejectionCode ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
                {relayLog.rejectionCode === 'bot_inactive'
                  ? 'This relay was rejected because the bot is inactive.'
                  : 'This relay was rejected because the bot requires StatRelay Pro (200+ servers).'}
              </div>
            ) : null}

            <section className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground">Timeline</h2>
              <LogTimeline variant="relay" relayProgress={progress} />
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground">Stats posted</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <StatCard label="Servers" value={relayLog.stats?.serverCount ?? 0} />
                <StatCard label="Shards" value={relayLog.stats?.shardCount ?? 0} />
                <StatCard label="Users" value={relayLog.stats?.userCount ?? 0} />
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground">Connection results</h2>
              <div className="rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Integration</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>HTTP</TableHead>
                      <TableHead>Sent</TableHead>
                      <TableHead>Confirmed</TableHead>
                      <TableHead>Result</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(relayLog.connections ?? []).map((entry, index) => (
                      <TableRow key={`${entry.integrationName}-${index}`}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <IntegrationBrandIcon
                              name={entry.integrationName}
                              branding={integrationBrandingByName[entry.integrationName]}
                            />
                            <span>{entry.integrationName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <ConnectionStatusBadge status={entry.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {entry.httpStatus ?? 'None'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {entry.sentAt
                            ? format(new Date(entry.sentAt), 'h:mm:ss a')
                            : 'None'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {entry.confirmedAt
                            ? format(new Date(entry.confirmedAt), 'h:mm:ss a')
                            : 'None'}
                        </TableCell>
                        <TableCell className="max-w-xs text-sm text-muted-foreground">
                          {entry.skipReason
                            ? `Skipped (${entry.skipReason.replace('_', ' ')})`
                            : entry.error ?? entry.responseSnippet ?? 'None'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value.toLocaleString()}</p>
    </div>
  )
}

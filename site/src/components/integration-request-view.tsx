'use client'

import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { Check, Filter, Search } from 'lucide-react'
import type { PaginatedDocs } from 'payload'

import { DashboardEmptyState, DashboardPage } from '@/components/dashboard-page'
import { IntegrationRequestSheet } from '@/components/integration-request-sheet'
import { IntegrationStatusBadge } from '@/components/status-badge'
import { LogTimeline } from '@/components/log-timeline'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { ConnectionRequest, SupportedConnection } from '@/payload/payload-types'

type StatusFilter = 'all' | ConnectionRequest['status']

type Props = {
  requests: ConnectionRequest[]
  integrations: PaginatedDocs<{
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }>
}

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'implemented', label: 'Implemented' },
  { value: 'rejected', label: 'Rejected' },
]

function filterByStatus(requests: ConnectionRequest[], status: StatusFilter) {
  if (status === 'all') return requests
  return requests.filter((request) => request.status === status)
}

export function IntegrationRequestView({ requests, integrations }: Props) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [search, setSearch] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)

  const visible = useMemo(() => {
    const byStatus = filterByStatus(requests, statusFilter)
    if (!search.trim()) return byStatus

    const query = search.toLowerCase()
    return byStatus.filter(
      (request) =>
        request.id.toLowerCase().includes(query) ||
        request.connectionName.toLowerCase().includes(query),
    )
  }, [requests, search, statusFilter])

  const statusLabel =
    statusOptions.find((option) => option.value === statusFilter)?.label ?? 'All statuses'

  const emptyMessage =
    search.trim() || statusFilter !== 'all'
      ? 'No requests match your filters.'
      : 'No integration requests yet.'

  const showEmptyAction = !search.trim() && statusFilter === 'all'

  return (
    <DashboardPage
      title="Integration requests"
      action={
        <button type="button" onClick={() => setSheetOpen(true)} className="btn-primary">
          + New
        </button>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search requests..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4" />
              {statusLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-44 p-1" align="end">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setStatusFilter(option.value)}
                className={cn(
                  'flex w-full items-center rounded-sm px-2 py-1.5 text-sm hover:bg-muted',
                  statusFilter === option.value && 'bg-muted',
                )}
              >
                <Check
                  className={cn(
                    'mr-2 h-4 w-4',
                    statusFilter === option.value ? 'opacity-100' : 'opacity-0',
                  )}
                />
                {option.label}
              </button>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      {visible.length === 0 ? (
        <DashboardEmptyState
          message={emptyMessage}
          action={
            showEmptyAction ? (
              <button type="button" onClick={() => setSheetOpen(true)} className="btn-primary">
                Request an integration
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Integration name</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.id}</TableCell>
                  <TableCell>{request.connectionName}</TableCell>
                  <TableCell>
                    <LogTimeline status={request.status} variant="integration" />
                  </TableCell>
                  <TableCell>
                    <IntegrationStatusBadge status={request.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(request.createdAt), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(request.updatedAt), 'MMM d, yyyy')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <IntegrationRequestSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        integrations={integrations}
      />
    </DashboardPage>
  )
}

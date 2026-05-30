'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { Check, Filter, Search } from 'lucide-react'
import type { PaginatedDocs } from 'payload'

import { DashboardEmptyState, DashboardPage } from '@/components/dashboard-page'
import { IntegrationRequestSheet } from '@/components/integration-request-sheet'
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

type StatusFilter = 'all' | 'all_requests' | ConnectionRequest['status']
type ScopeFilter = 'all' | 'mine'

type FilterOption = { value: StatusFilter; label: string }

const viewFilterOptions: FilterOption[] = [
  { value: 'all', label: 'Active requests' },
  { value: 'all_requests', label: 'All requests' },
]

const statusFilterOptions: FilterOption[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'implemented', label: 'Implemented' },
  { value: 'rejected', label: 'Rejected' },
]

const filterOptions: FilterOption[] = [...viewFilterOptions, ...statusFilterOptions]

type Props = {
  requests: ConnectionRequest[]
  integrations: PaginatedDocs<{
    id: SupportedConnection['id']
    displayName: SupportedConnection['displayName']
    branding: SupportedConnection['branding']
  }>
  currentUserId: string
}

function getCreatedById(request: ConnectionRequest): string | undefined {
  if (!request.createdBy) return undefined
  return typeof request.createdBy === 'string' ? request.createdBy : request.createdBy.id
}

function filterByStatus(requests: ConnectionRequest[], status: StatusFilter) {
  if (status === 'all') {
    return requests.filter(
      (request) => request.status !== 'implemented' && request.status !== 'rejected',
    )
  }
  if (status === 'all_requests') {
    return requests
  }
  return requests.filter((request) => request.status === status)
}

function filterByScope(requests: ConnectionRequest[], scope: ScopeFilter, currentUserId: string) {
  if (scope === 'all') return requests
  return requests.filter((request) => getCreatedById(request) === currentUserId)
}

export function IntegrationRequestView({ requests, integrations, currentUserId }: Props) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all')
  const [search, setSearch] = useState('')
  const [sheetOpen, setSheetOpen] = useState(false)

  const visible = useMemo(() => {
    const byScope = filterByScope(requests, scopeFilter, currentUserId)
    const byStatus = filterByStatus(byScope, statusFilter)
    if (!search.trim()) return byStatus

    const query = search.toLowerCase()
    return byStatus.filter(
      (request) =>
        request.id.toLowerCase().includes(query) ||
        request.connectionName.toLowerCase().includes(query) ||
        (request.siteUrl?.toLowerCase().includes(query) ?? false),
    )
  }, [requests, search, statusFilter, scopeFilter, currentUserId])

  const statusLabel =
    filterOptions.find((option) => option.value === statusFilter)?.label ?? 'Active requests'

  const emptyMessage =
    search.trim() || statusFilter !== 'all' || scopeFilter !== 'all'
      ? 'No requests match your filters.'
      : 'No integration requests yet.'

  const showEmptyAction =
    !search.trim() && statusFilter === 'all' && scopeFilter === 'all'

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
        <div className="flex rounded-md border border-border p-0.5">
          <button
            type="button"
            onClick={() => setScopeFilter('all')}
            className={cn(
              'rounded-sm px-3 py-1.5 text-sm transition-colors',
              scopeFilter === 'all' ? 'bg-muted font-medium' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            All requests
          </button>
          <button
            type="button"
            onClick={() => setScopeFilter('mine')}
            className={cn(
              'rounded-sm px-3 py-1.5 text-sm transition-colors',
              scopeFilter === 'mine' ? 'bg-muted font-medium' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Mine only
          </button>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4" />
              {statusLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-52 p-1" align="end">
            <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">View</p>
            {viewFilterOptions.map((option) => (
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
            <div className="my-1 border-t border-border" />
            <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Status</p>
            {statusFilterOptions.map((option) => (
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
                <TableHead>Created</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((request) => (
                  <TableRow key={request.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">
                      <Link
                        href={`/dashboard/integration-request/${request.id}`}
                        className="block"
                      >
                        {request.id.slice(0, 8)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/dashboard/integration-request/${request.id}`}
                        className="block"
                      >
                        {request.connectionName}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/integration-request/${request.id}`} className="block">
                        <LogTimeline status={request.status} variant="integration" />
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <Link href={`/dashboard/integration-request/${request.id}`} className="block">
                        {format(new Date(request.createdAt), 'MMM d, yyyy')}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <Link href={`/dashboard/integration-request/${request.id}`} className="block">
                        {format(new Date(request.updatedAt), 'MMM d, yyyy')}
                      </Link>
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
        existingRequests={requests}
      />
    </DashboardPage>
  )
}

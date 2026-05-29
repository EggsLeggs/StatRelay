'use client'

import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { Bot, CalendarIcon, Check, Filter, Package, Search } from 'lucide-react'

import { DashboardEmptyState, DashboardPage } from '@/components/dashboard-page'
import { LogTimeline } from '@/components/log-timeline'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

type LogStatus = 'draft' | 'in-progress' | 'arrived' | 'canceled'
type StatusFilter = 'all' | LogStatus

type LogEntry = {
  id: string
  bot: string
  status: LogStatus
  timestamp: string
  integrations?: string[]
}

const logs: LogEntry[] = [
  {
    id: '5574',
    bot: 'GateKeeper',
    status: 'in-progress',
    timestamp: '2021-04-14T12:00:00Z',
    integrations: ['Top.gg'],
  },
  {
    id: '5575',
    bot: 'Astro',
    status: 'draft',
    timestamp: '2021-04-14T12:00:00Z',
    integrations: ['Top.gg'],
  },
  {
    id: '5576',
    bot: 'RelayBot',
    status: 'arrived',
    timestamp: '2021-04-13T09:30:00Z',
    integrations: ['Top.gg', 'Discord Bot List'],
  },
  {
    id: '5577',
    bot: 'StatsHub',
    status: 'canceled',
    timestamp: '2021-04-12T16:45:00Z',
    integrations: ['Top.gg'],
  },
]

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'canceled', label: 'Canceled' },
]

function filterByStatus(logs: LogEntry[], status: StatusFilter) {
  if (status === 'all') return logs
  return logs.filter((log) => log.status === status)
}

export function LogsView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [search, setSearch] = useState('')

  const visible = useMemo(() => {
    const byStatus = filterByStatus(logs, statusFilter)
    if (!search.trim()) return byStatus

    const query = search.toLowerCase()
    return byStatus.filter(
      (log) =>
        log.id.toLowerCase().includes(query) ||
        log.bot.toLowerCase().includes(query) ||
        log.integrations?.some((integration) => integration.toLowerCase().includes(query)),
    )
  }, [search, statusFilter])

  const statusLabel =
    statusOptions.find((option) => option.value === statusFilter)?.label ?? 'All statuses'

  const emptyMessage =
    search.trim() || statusFilter !== 'all'
      ? 'No logs match your filters.'
      : 'No logs yet.'

  return (
    <DashboardPage title="Logs">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="sm">
          <Bot className="h-4 w-4" />
          All bots
        </Button>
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
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">
              <CalendarIcon className="h-4 w-4" />
              Date range
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar mode="range" numberOfMonths={2} />
          </PopoverContent>
        </Popover>
      </div>

      {visible.length === 0 ? (
        <DashboardEmptyState message={emptyMessage} />
      ) : (
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Log ID</TableHead>
                <TableHead>Bot</TableHead>
                <TableHead>Timeline</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Integrations</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{log.id}</TableCell>
                  <TableCell>{log.bot}</TableCell>
                  <TableCell>
                    <LogTimeline status={log.status} variant="relay" />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(log.timestamp), 'MMM d, yyyy h:mm a')}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {log.integrations?.map((integration) => (
                        <TooltipProvider key={integration}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                              >
                                <Package className="h-4 w-4" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{integration}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardPage>
  )
}

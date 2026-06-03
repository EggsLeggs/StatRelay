'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { endOfDay, format, startOfDay } from 'date-fns'
import { Bot as BotIcon, CalendarIcon, Check, Filter, Search } from 'lucide-react'
import type { DateRange } from 'react-day-picker'

import { DashboardEmptyState, DashboardPage } from '@/components/dashboard-page'
import { IntegrationBrandIcon } from '@/components/integration-brand-icon'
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
import {
  getRelayLogBotId,
  getRelayLogBotName,
  getRelayLogIntegrationNames,
  getRelayTimelineProgress,
  isRelayLogInProgress,
} from '@/lib/relay-log-timeline'
import { cn } from '@/lib/utils'
import type { IntegrationBrandingByName } from '@/lib/relay-logs'
import type { Bot, RelayLog } from '@/payload/payload-types'

type StatusFilter = 'all' | RelayLog['status']
type BotFilter = 'all' | string

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'received', label: 'Received' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
  { value: 'partial_failure', label: 'Partial failure' },
  { value: 'failed', label: 'Failed' },
  { value: 'rejected', label: 'Rejected' },
]

type BotFilterOption = Pick<Bot, 'id' | 'name' | 'avatar'>

type Props = {
  logs: RelayLog[]
  bots: BotFilterOption[]
  integrationBrandingByName: IntegrationBrandingByName
}

function filterByStatus(logs: RelayLog[], status: StatusFilter) {
  if (status === 'all') return logs
  return logs.filter((log) => log.status === status)
}

function filterByBot(logs: RelayLog[], botFilter: BotFilter) {
  if (botFilter === 'all') return logs
  return logs.filter((log) => getRelayLogBotId(log) === botFilter)
}

function filterByDateRange(logs: RelayLog[], range: DateRange | undefined) {
  if (!range?.from) return logs

  const from = startOfDay(range.from)
  const to = endOfDay(range.to ?? range.from)

  return logs.filter((log) => {
    const received = new Date(log.receivedAt)
    return received >= from && received <= to
  })
}

function getBotDisplayName(bot: Pick<Bot, 'name'>): string {
  return bot.name?.trim() || 'Unnamed bot'
}

export function LogsView({ logs, bots, integrationBrandingByName }: Props) {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [botFilter, setBotFilter] = useState<BotFilter>('all')
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [search, setSearch] = useState('')

  const botOptions = useMemo(
    () =>
      [...bots]
        .map((bot) => ({
          id: bot.id,
          name: getBotDisplayName(bot),
          avatar: bot.avatar ?? null,
        }))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
    [bots],
  )

  const selectedBot = botFilter === 'all' ? null : botOptions.find((bot) => bot.id === botFilter)

  const hasInProgress = logs.some(isRelayLogInProgress)

  useEffect(() => {
    if (!hasInProgress) return

    const interval = window.setInterval(() => {
      router.refresh()
    }, 3000)

    return () => window.clearInterval(interval)
  }, [hasInProgress, router])

  const visible = useMemo(() => {
    const byDate = filterByDateRange(logs, dateRange)
    const byBot = filterByBot(byDate, botFilter)
    const byStatus = filterByStatus(byBot, statusFilter)
    if (!search.trim()) return byStatus

    const query = search.toLowerCase()
    return byStatus.filter((log) => {
      const botName = getRelayLogBotName(log).toLowerCase()
      const integrations = getRelayLogIntegrationNames(log)
      return (
        log.id.toLowerCase().includes(query) ||
        botName.includes(query) ||
        integrations.some((integration) => integration.toLowerCase().includes(query))
      )
    })
  }, [botFilter, dateRange, logs, search, statusFilter])

  const statusLabel =
    statusOptions.find((option) => option.value === statusFilter)?.label ?? 'All statuses'

  const botLabel =
    botFilter === 'all'
      ? 'All bots'
      : (botOptions.find((bot) => bot.id === botFilter)?.name ?? 'All bots')

  const dateRangeLabel = (() => {
    if (!dateRange?.from) return 'Date range'
    if (!dateRange.to) return format(dateRange.from, 'MMM d, yyyy')
    if (dateRange.from.getTime() === dateRange.to.getTime()) {
      return format(dateRange.from, 'MMM d, yyyy')
    }
    const sameYear = dateRange.from.getFullYear() === dateRange.to.getFullYear()
    if (sameYear) {
      return `${format(dateRange.from, 'MMM d')} to ${format(dateRange.to, 'MMM d, yyyy')}`
    }
    return `${format(dateRange.from, 'MMM d, yyyy')} to ${format(dateRange.to, 'MMM d, yyyy')}`
  })()

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'all' ||
    botFilter !== 'all' ||
    dateRange?.from != null

  const emptyMessage = hasActiveFilters ? 'No logs match your filters.' : 'No logs yet.'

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
        {botOptions.length > 0 ? (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                {selectedBot?.avatar ? (
                  <Image
                    src={selectedBot.avatar}
                    alt=""
                    width={16}
                    height={16}
                    className="h-4 w-4 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <BotIcon className="h-4 w-4 shrink-0" />
                )}
                {botLabel}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="max-h-72 w-56 overflow-y-auto p-1" align="start">
              <button
                type="button"
                onClick={() => setBotFilter('all')}
                className={cn(
                  'flex w-full items-center rounded-sm px-2 py-1.5 text-sm hover:bg-muted',
                  botFilter === 'all' && 'bg-muted',
                )}
              >
                <Check
                  className={cn('mr-2 h-4 w-4', botFilter === 'all' ? 'opacity-100' : 'opacity-0')}
                />
                All bots
              </button>
              {botOptions.map((bot) => (
                <button
                  key={bot.id}
                  type="button"
                  onClick={() => setBotFilter(bot.id)}
                  className={cn(
                    'flex w-full items-center rounded-sm px-2 py-1.5 text-sm hover:bg-muted',
                    botFilter === bot.id && 'bg-muted',
                  )}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4 shrink-0',
                      botFilter === bot.id ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <span className="truncate">{bot.name}</span>
                </button>
              ))}
            </PopoverContent>
          </Popover>
        ) : null}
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
            <Button
              variant="outline"
              size="sm"
              className={cn(dateRange?.from && 'border-primary/50')}
            >
              <CalendarIcon className="h-4 w-4" />
              {dateRangeLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-visible p-0" align="end">
            <Calendar
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={setDateRange}
              numberOfMonths={2}
            />
            {dateRange?.from ? (
              <div className="flex justify-end border-t border-border p-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setDateRange(undefined)}>
                  Clear
                </Button>
              </div>
            ) : null}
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
              {visible.map((log) => {
                const integrations = getRelayLogIntegrationNames(log)
                const progress = getRelayTimelineProgress(log)

                return (
                  <TableRow key={log.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">
                      <Link href={`/dashboard/logs/${log.id}`} className="block">
                        {log.id.slice(-6).toUpperCase()}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/logs/${log.id}`} className="block">
                        {getRelayLogBotName(log)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/logs/${log.id}`} className="block">
                        <LogTimeline variant="relay" relayProgress={progress} />
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <Link href={`/dashboard/logs/${log.id}`} className="block">
                        {format(new Date(log.receivedAt), 'MMM d, yyyy h:mm a')}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/dashboard/logs/${log.id}`} className="block">
                        <div className="flex items-center gap-2">
                          {integrations.map((integration) => (
                            <TooltipProvider key={integration}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="inline-flex rounded-md">
                                    <IntegrationBrandIcon
                                      name={integration}
                                      branding={integrationBrandingByName[integration]}
                                    />
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{integration}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          ))}
                        </div>
                      </Link>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardPage>
  )
}

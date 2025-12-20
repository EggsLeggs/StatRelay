'use client'

import { useState, useEffect, useMemo } from 'react'
import { Info } from '@phosphor-icons/react/dist/csr/Info'
import { Bot } from '@phosphor-icons/react/dist/csr/Bot'
import { Calendar } from '@phosphor-icons/react/dist/csr/Calendar'
import { Package } from '@phosphor-icons/react/dist/csr/Package'
import { ClockCounterClockwise } from '@phosphor-icons/react/dist/csr/ClockCounterClockwise'
import { MagnifyingGlass } from '@phosphor-icons/react/dist/csr/MagnifyingGlass'
import { X } from '@phosphor-icons/react/dist/csr/X'
import { cn } from '@/lib/utils'
import { EmptyState } from './empty-state'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar as CalendarComponent } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { LogTimeline } from './log-timeline'
import { Input } from './ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'

const logs = [
  {
    id: '5574',
    bot: 'GateKeeper',
    status: 'in-progress',
    progress: {
      completed: 2,
      failed: 0,
      total: 3,
    },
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
]

export function LogTable() {
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  // Debounce search query with 300ms delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Filter logs based on debounced search query
  const filteredLogs = useMemo(() => {
    if (!debouncedQuery.trim()) {
      return logs
    }

    const query = debouncedQuery.toLowerCase()
    return logs.filter(
      (log) =>
        log.id.toLowerCase().includes(query) ||
        log.bot.toLowerCase().includes(query) ||
        (log.integrations?.some((integration) => integration.toLowerCase().includes(query)) ??
          false),
    )
  }, [debouncedQuery])

  const handleClearSearch = () => {
    setSearchQuery('')
    setDebouncedQuery('')
  }

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={ClockCounterClockwise}
        title="No logs available"
        description="Logs will appear here as your bots post stats to integrations."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative max-w-sm">
          <Input
            placeholder="Search logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-8"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-9 w-9"
              onClick={handleClearSearch}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Clear search</span>
            </Button>
          )}
        </div>
        <Select>
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue placeholder="All Bots" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Bots</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-9">
              <Calendar className="mr-2 h-4 w-4" weight="regular" />
              Date Range
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent mode="range" numberOfMonths={2} />
          </PopoverContent>
        </Popover>
      </div>

      {filteredLogs.length === 0 ? (
        <EmptyState
          icon={MagnifyingGlass}
          title="No logs found"
          description={
            debouncedQuery
              ? `No logs match "${debouncedQuery}". Try a different search term.`
              : 'No logs available with the current filters.'
          }
        />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Log ID</TableHead>
                <TableHead>Bot</TableHead>
                <TableHead>Relay Timeline</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Integrations</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs">{log.id}</TableCell>
                  <TableCell>{log.bot}</TableCell>
                  <TableCell>
                    <LogTimeline status={log.status as any} />
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.status === 'in-progress'
                          ? 'warning'
                          : log.status === 'arrived'
                            ? 'success'
                            : log.status === 'canceled'
                              ? 'destructive'
                              : 'muted'
                      }
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{log.timestamp}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {log.integrations?.map((integration) => (
                        <TooltipProvider key={integration}>
                          <Tooltip>
                            <TooltipTrigger>
                              <Package className="h-4 w-4 text-muted-foreground" weight="regular" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{integration}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <span className="sr-only">More options</span>
                      <span>⋯</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

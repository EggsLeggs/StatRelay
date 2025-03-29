import { BadgeInfo, Bot, CalendarIcon, CaseUpper, Fingerprint, Package, Type } from 'lucide-react'
import { cn } from '@/app/(frontend)/_lib/utils'

import { Button } from '@/app/(frontend)/_components/ui/button'
import { Calendar } from '@/app/(frontend)/_components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/app/(frontend)/_components/ui/popover'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/(frontend)/_components/ui/table'
import { LogTimeline } from './log-timeline'
import { Input } from './ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'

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
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <Input placeholder="Search logs..." />
            <Button variant="outline" className="h-8">
              <Bot className="mr-1 h-4 w-4" />
              All Bots
            </Button>
            <Button variant="outline" className="h-8">
              <BadgeInfo className="mr-1 h-4 w-4" />
              All Statuses
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-8">
                  <CalendarIcon className="mr-1 h-4 w-4" />2 Feb - 14 apr
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar mode="range" numberOfMonths={2} />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Log ID</TableHead>
              <TableHead className="flex items-center gap-2">
                Bot
                <Button variant="outline" className="h-6 w-6">
                  <Type className="h-4 w-4" />
                  {/* <Fingerprint className="h-4 w-4" />  TODO: Show an id button when showing bot id*/}
                </Button>
              </TableHead>
              <TableHead>Relay Timeline</TableHead>
              <TableHead className="flex items-center gap-2">
                Status
                <Button variant="outline" className="h-6 w-6">
                  <CaseUpper className="h-4 w-4" />
                  {/* <Ellipsis className="h-4 w-4" />  TODO: Show an elipsis icon for more advanced statuses (dots with colours for each process)*/}
                </Button>
              </TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Integrations</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{log.id}</TableCell>
                <TableCell>{log.bot}</TableCell>
                <TableCell>
                  <LogTimeline status={log.status as any} />
                </TableCell>
                <TableCell>
                  <span
                    className={cn('inline-flex items-center rounded-full px-2 py-1 text-xs', {
                      'bg-blue-50 text-blue-700': log.status === 'in-progress',
                      'bg-green-50 text-green-700': log.status === 'arrived',
                      'bg-red-50 text-red-700': log.status === 'canceled',
                      'bg-gray-50 text-gray-700': log.status === 'draft',
                    })}
                  >
                    {log.status}
                  </span>
                </TableCell>
                <TableCell>{log.timestamp}</TableCell>
                <TableCell>
                  {log.integrations?.map((integration) => (
                    // TODO: replace icon with actual integration icon and a colon followed by the integration status code returned
                    <TooltipProvider key={integration}>
                      <Tooltip>
                        <TooltipTrigger>
                          <Package className="h-4 w-4" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{integration}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ))}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm">
                    •••
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

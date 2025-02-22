import { BadgeInfo } from 'lucide-react'
import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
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

const logs = [
  {
    id: '5574',
    integrationName: 'GateKeeper',
    status: 'in-progress',
    createdTimestamp: '2021-04-14T12:00:00Z',
    lastUpdatedTimestamp: '2021-04-14T12:00:00Z',
  },
  {
    id: '5575',
    integrationName: 'Astro',
    status: 'draft',
    createdTimestamp: '2021-04-14T12:00:00Z',
    lastUpdatedTimestamp: '2021-04-14T12:00:00Z',
  },
]

export function IntegrationRequestTable() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <Input placeholder="Search requests..." />
            <Button variant="outline" className="h-8">
              <BadgeInfo className="mr-1 h-4 w-4" />
              All Statuses
            </Button>
          </div>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request ID</TableHead>
              <TableHead>Integration Name</TableHead>
              <TableHead>Request Progress</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{log.id}</TableCell>
                <TableCell>{log.integrationName}</TableCell>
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
                <TableCell>{log.createdTimestamp}</TableCell>
                <TableCell>{log.lastUpdatedTimestamp}</TableCell>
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

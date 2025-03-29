import { BadgeInfo } from 'lucide-react'
import { cn } from '@/app/(frontend)/_lib/utils'
import payloadConfig from '@payload-config'

import { Button } from '@/app/(frontend)/_components/ui/button'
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
import { getPayload } from 'payload'

export async function IntegrationRequestTable() {
  const payload = await getPayload({ config: payloadConfig })

  const { docs: integrationRequests } = await payload.find({
    collection: 'connectionRequests',
    draft: false,
    limit: 1000,
    pagination: false,
    // overrideAccess: false, // TODO enable this
  })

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
            {integrationRequests.map((integrationRequest) => (
              <TableRow key={integrationRequest.id}>
                <TableCell>{integrationRequest.id}</TableCell>
                <TableCell>{integrationRequest.connectionName}</TableCell>
                <TableCell>
                  <LogTimeline status={integrationRequest.status as any} />
                </TableCell>
                <TableCell>
                  <span
                    className={cn('inline-flex items-center rounded-full px-2 py-1 text-xs', {
                      'bg-blue-50 text-blue-700': integrationRequest.status === 'accepted',
                      'bg-green-50 text-green-700': integrationRequest.status === 'implemented',
                      'bg-red-50 text-red-700': integrationRequest.status === 'rejected',
                      'bg-gray-50 text-gray-700': integrationRequest.status === 'pending',
                    })}
                  >
                    {integrationRequest.status}
                  </span>
                </TableCell>
                <TableCell>{integrationRequest.createdAt}</TableCell>
                <TableCell>{integrationRequest.updatedAt}</TableCell>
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

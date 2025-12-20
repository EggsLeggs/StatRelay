'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select'
import type { ConnectionRequest } from '@/payload/payload-types'
import { Envelope } from '@phosphor-icons/react/dist/csr/Envelope'
import { EmptyState } from './empty-state'

interface IntegrationRequestTableClientProps {
  integrationRequests: ConnectionRequest[]
}

export function IntegrationRequestTableClient({
  integrationRequests,
}: IntegrationRequestTableClientProps) {
  if (integrationRequests.length === 0) {
    return (
      <EmptyState
        icon={Envelope}
        title="No requests yet"
        description="Integration requests will appear here when users submit them."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Input placeholder="Search requests..." className="max-w-sm" />
        <Select>
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
          </SelectContent>
        </Select>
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
                <TableCell className="font-mono text-xs">{integrationRequest.id}</TableCell>
                <TableCell>{integrationRequest.connectionName}</TableCell>
                <TableCell>
                  <LogTimeline status={integrationRequest.status as any} />
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      integrationRequest.status === 'implemented'
                        ? 'success'
                        : integrationRequest.status === 'accepted'
                          ? 'warning'
                          : integrationRequest.status === 'rejected'
                            ? 'destructive'
                            : 'muted'
                    }
                  >
                    {integrationRequest.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {integrationRequest.createdAt}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {integrationRequest.updatedAt}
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
    </div>
  )
}


import type { ComponentProps } from 'react'

import { Badge } from '@/components/ui/badge'
import type { ConnectionRequest } from '@/payload/payload-types'

type LogStatus = 'draft' | 'in-progress' | 'arrived' | 'canceled'

const logStatusVariants: Record<LogStatus, ComponentProps<typeof Badge>['variant']> = {
  draft: 'muted',
  'in-progress': 'secondary',
  arrived: 'default',
  canceled: 'destructive',
}

const integrationStatusVariants: Record<
  ConnectionRequest['status'],
  ComponentProps<typeof Badge>['variant']
> = {
  pending: 'muted',
  assigned: 'secondary',
  implemented: 'default',
  rejected: 'destructive',
}

export function LogStatusBadge({ status }: { status: LogStatus }) {
  return (
    <Badge variant={logStatusVariants[status]} className="capitalize">
      {status.replaceAll('-', ' ')}
    </Badge>
  )
}

export function IntegrationStatusBadge({ status }: { status: ConnectionRequest['status'] }) {
  return <Badge variant={integrationStatusVariants[status]} className="capitalize">{status}</Badge>
}

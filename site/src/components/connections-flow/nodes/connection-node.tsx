'use client'

import { memo } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Circle, CircleCheck, CircleOff } from 'lucide-react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

import { Media } from '@/components/media/media'
import type { ConnectionNodeData } from '@/lib/connections-flow-layout'
import { FlowNodeCard } from '@/components/connections-flow/nodes/flow-node-card'
import { cn } from '@/lib/utils'

function ConnectionStatus({ data }: { data: ConnectionNodeData }) {
  if (!data.enabled) {
    return (
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <CircleOff className="h-3 w-3 shrink-0" />
        Inactive
      </p>
    )
  }

  if (!data.configured) {
    return (
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <CircleOff className="h-3 w-3 shrink-0" />
        Unconfigured
      </p>
    )
  }

  if (data.relaying && data.lastRelayAt) {
    return (
      <p className="flex items-center gap-1 text-xs text-foreground">
        <Circle className="h-3 w-3 shrink-0 fill-emerald-500 text-emerald-500" />
        Last updated{' '}
        {formatDistanceToNow(new Date(data.lastRelayAt), { addSuffix: false })}
      </p>
    )
  }

  if (data.relaying) {
    return (
      <p className="flex items-center gap-1 text-xs text-foreground">
        <Circle className="h-3 w-3 shrink-0 fill-emerald-500 text-emerald-500" />
        Relaying
      </p>
    )
  }

  return (
    <p className="flex items-center gap-1 text-xs text-muted-foreground">
      <CircleCheck className="h-3 w-3 shrink-0" />
      Configured
    </p>
  )
}

function ConnectionNodeComponent({ data }: NodeProps) {
  const nodeData = data as ConnectionNodeData

  return (
    <>
      <Handle type="target" position={Position.Left} />
      <FlowNodeCard
        className={cn(
          'cursor-pointer transition-shadow hover:ring-2 hover:ring-ring/30',
          !nodeData.enabled && 'opacity-70',
        )}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
            style={{ backgroundColor: nodeData.logoBackgroundColor }}
          >
            <Media
              imgClassName="object-cover"
              className="h-2/3 w-2/3"
              resource={nodeData.logo}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{nodeData.displayName}</p>
            <ConnectionStatus data={nodeData} />
          </div>
        </div>
      </FlowNodeCard>
    </>
  )
}

export const ConnectionNode = memo(ConnectionNodeComponent)

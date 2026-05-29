'use client'

import { memo } from 'react'
import { Atom, CircleCheck, CircleOff, Plus } from 'lucide-react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

import type { StatRelayNodeData } from '@/lib/connections-flow-layout'
import { FlowNodeCard } from '@/components/connections-flow/nodes/flow-node-card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function StatRelayNodeComponent({ data }: NodeProps) {
  const { active, onAddConnection } = data as StatRelayNodeData

  return (
    <>
      <Handle type="target" position={Position.Left} className="!bg-border !w-2 !h-2" />
      <div className="relative">
        <FlowNodeCard>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Atom className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Stat Relay</p>
              <p
                className={cn(
                  'flex items-center gap-1 text-xs',
                  active ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {active ? (
                  <CircleCheck className="h-3 w-3 shrink-0" />
                ) : (
                  <CircleOff className="h-3 w-3 shrink-0" />
                )}
                {active ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>
        </FlowNodeCard>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="absolute -right-3 top-1/2 z-10 h-7 w-7 -translate-y-1/2 rounded-full border-border bg-background shadow-sm nodrag nopan"
          aria-label="Add connection"
          onClick={(e) => {
            e.stopPropagation()
            onAddConnection()
          }}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-border !w-2 !h-2 !right-0" />
    </>
  )
}

export const StatRelayNode = memo(StatRelayNodeComponent)

'use client'

import { memo, useState } from 'react'
import { Atom, CircleCheck, CircleOff, Plus } from 'lucide-react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

import type { StatRelayNodeData } from '@/lib/connections-flow-layout'
import {
  FlowNodeCard,
  flowAddConnectionControlClassName,
  statRelayIconClassName,
} from '@/components/connections-flow/nodes/flow-node-card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function StatRelayNodeComponent({ data }: NodeProps) {
  const { active, internalId, onAddConnection } = data as StatRelayNodeData
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(internalId)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  const statusLabel = active ? 'Active' : 'Inactive'
  const StatusIcon = active ? CircleCheck : CircleOff

  return (
    <>
      <Handle type="target" position={Position.Left} />
      <div className="relative">
        <FlowNodeCard
          className="group/statrelay w-[244px] cursor-pointer pr-5 transition-shadow hover:ring-2 hover:ring-ring/30"
          onClick={() => void handleCopy()}
        >
          <div className="flex items-center gap-2.5">
            <div className={statRelayIconClassName}>
              <Atom className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-tight">StatRelay</p>
              {copied ? (
                <p className="truncate font-mono text-xs text-muted-foreground">Copied!</p>
              ) : (
                <div className="relative h-4 overflow-hidden">
                  <div className="transition-transform duration-300 ease-out group-hover/statrelay:-translate-y-1/2">
                    <p className="flex items-center gap-1 truncate text-xs leading-4 text-muted-foreground">
                      <StatusIcon className="h-3 w-3 shrink-0" />
                      {statusLabel}
                    </p>
                    <p
                      className="flex items-center truncate font-mono text-[11px] leading-4 text-muted-foreground tabular-nums"
                      title={internalId}
                    >
                      {internalId}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </FlowNodeCard>
        <Button
          type="button"
          size="icon"
          variant="outline"
          className={cn(
            'absolute -right-3 top-1/2 z-10 h-7 w-7 -translate-y-1/2 nodrag nopan',
            flowAddConnectionControlClassName,
          )}
          aria-label="Add connection"
          onClick={(e) => {
            e.stopPropagation()
            onAddConnection()
          }}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
      <Handle type="source" position={Position.Right} className="!right-0" />
    </>
  )
}

export const StatRelayNode = memo(StatRelayNodeComponent)

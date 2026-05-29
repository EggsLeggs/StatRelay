'use client'

import { memo } from 'react'
import Image from 'next/image'
import { Handle, Position, type NodeProps } from '@xyflow/react'

import type { BotNodeData } from '@/lib/connections-flow-layout'
import { FlowNodeCard } from '@/components/connections-flow/nodes/flow-node-card'

function BotNodeComponent({ data }: NodeProps) {
  const { name, botId, avatar } = data as BotNodeData

  return (
    <>
      <Handle type="source" position={Position.Right} className="!bg-border !w-2 !h-2" />
      <FlowNodeCard>
        <div className="flex items-center gap-2.5">
          <Image
            src={avatar || '/default-avatar.png'}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name || 'Untitled bot'}</p>
            <p className="truncate font-mono text-xs text-muted-foreground">{botId ?? '—'}</p>
          </div>
        </div>
      </FlowNodeCard>
    </>
  )
}

export const BotNode = memo(BotNodeComponent)

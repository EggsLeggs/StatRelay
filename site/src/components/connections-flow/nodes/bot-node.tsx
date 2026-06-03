'use client'

import { memo, useState } from 'react'
import Image from 'next/image'
import { Handle, Position, type NodeProps } from '@xyflow/react'

import type { BotNodeData } from '@/lib/connections-flow-layout'
import { FlowNodeCard } from '@/components/connections-flow/nodes/flow-node-card'

function BotNodeComponent({ data }: NodeProps) {
  const { name, botId, internalId, avatar } = data as BotNodeData
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(internalId)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <>
      <Handle type="source" position={Position.Right} />
      <FlowNodeCard
        className="cursor-pointer transition-shadow hover:ring-2 hover:ring-ring/30"
        onClick={() => void handleCopy()}
      >
        <div className="flex items-center gap-2.5">
          <Image
            src={avatar || '/default-avatar.png'}
            alt=""
            width={32}
            height={32}
            priority
            className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name || 'Untitled bot'}</p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {copied ? 'Copied!' : (botId ?? 'None')}
            </p>
          </div>
        </div>
      </FlowNodeCard>
    </>
  )
}

export const BotNode = memo(BotNodeComponent)

'use client'

import { memo } from 'react'
import Image from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import { Atom, Circle, CircleCheck, CircleOff, Plus } from 'lucide-react'
import { Handle, Position, type NodeProps } from '@xyflow/react'

import {
  FlowNodeCard,
  flowAddConnectionControlClassName,
  statRelayIconClassName,
} from '@/components/connections-flow/nodes/flow-node-card'
import type { ConnectionNodeData } from '@/lib/connections-flow-layout'
import { cn } from '@/lib/utils'

type HeroConnectionNodeData = ConnectionNodeData

function connectionLogoSrc(data: HeroConnectionNodeData): string | undefined {
  if (typeof data.logo === 'string' && data.logo.startsWith('/')) {
    return data.logo
  }
  return undefined
}

function HeroBotNodeComponent({ data }: NodeProps) {
  const { name, botId, avatar } = data as {
    name: string
    botId: string | null
    avatar: string | null
  }

  return (
    <>
      <Handle type="source" position={Position.Right} />
      <FlowNodeCard>
        <div className="flex items-center gap-2.5">
          {avatar ? (
            <Image
              src={avatar}
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="h-8 w-8 shrink-0 rounded-full border border-border bg-muted" />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate font-mono text-xs text-muted-foreground">{botId ?? 'None'}</p>
          </div>
        </div>
      </FlowNodeCard>
    </>
  )
}

function HeroStatRelayNodeComponent({ data }: NodeProps) {
  const { active } = data as { active: boolean }
  const StatusIcon = active ? CircleCheck : CircleOff

  return (
    <>
      <Handle type="target" position={Position.Left} />
      <div className="relative">
        <FlowNodeCard className="w-[244px] pr-5">
          <div className="flex items-center gap-2.5">
            <div className={statRelayIconClassName}>
              <Atom className="h-4 w-4" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-tight">StatRelay</p>
              <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                <StatusIcon className="h-3 w-3 shrink-0" aria-hidden />
                {active ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>
        </FlowNodeCard>
        <span
          className={cn(
            'absolute -right-3 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center',
            flowAddConnectionControlClassName,
          )}
          aria-hidden
        >
          <Plus className="h-3.5 w-3.5" />
        </span>
      </div>
      <Handle type="source" position={Position.Right} className="!right-0" />
    </>
  )
}

function HeroConnectionStatus({ data }: { data: HeroConnectionNodeData }) {
  if (!data.enabled) {
    return (
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <CircleOff className="h-3 w-3 shrink-0" aria-hidden />
        Inactive
      </p>
    )
  }

  if (!data.configured) {
    return (
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <CircleOff className="h-3 w-3 shrink-0" aria-hidden />
        Unconfigured
      </p>
    )
  }

  if (data.relaying && data.lastRelayAt) {
    return (
      <p className="flex items-center gap-1 text-xs text-foreground">
        <Circle className="h-3 w-3 shrink-0 fill-emerald-500 text-emerald-500" aria-hidden />
        Last updated {formatDistanceToNow(new Date(data.lastRelayAt), { addSuffix: false })}
      </p>
    )
  }

  return (
    <p className="flex items-center gap-1 text-xs text-muted-foreground">
      <CircleCheck className="h-3 w-3 shrink-0" aria-hidden />
      Configured
    </p>
  )
}

function HeroConnectionNodeComponent({ data }: NodeProps) {
  const nodeData = data as HeroConnectionNodeData
  const logoSrc = connectionLogoSrc(nodeData)
  const logoFillsContainer = nodeData.connectionId === 'topgg'

  return (
    <>
      <Handle type="target" position={Position.Left} />
      <FlowNodeCard className={cn(!nodeData.enabled && 'opacity-70')}>
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              'relative h-8 w-8 shrink-0 overflow-hidden rounded-md',
              logoFillsContainer && 'bg-white',
            )}
            style={
              logoFillsContainer ? undefined : { backgroundColor: nodeData.logoBackgroundColor }
            }
          >
            {logoSrc ? (
              <Image
                src={logoSrc}
                alt=""
                width={32}
                height={32}
                unoptimized
                className={cn(
                  'h-full w-full rounded-md',
                  logoFillsContainer ? 'object-cover' : 'object-contain p-1',
                )}
                style={
                  logoFillsContainer ? undefined : { backgroundColor: nodeData.logoBackgroundColor }
                }
              />
            ) : (
              <span className="text-xs font-semibold text-white" aria-hidden>
                {nodeData.displayName.slice(0, 1)}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{nodeData.displayName}</p>
            <HeroConnectionStatus data={nodeData} />
          </div>
        </div>
      </FlowNodeCard>
    </>
  )
}

export const heroFlowNodeTypes = {
  bot: memo(HeroBotNodeComponent),
  statRelay: memo(HeroStatRelayNodeComponent),
  connection: memo(HeroConnectionNodeComponent),
}

import type { Edge, Node } from '@xyflow/react'
import { MarkerType } from '@xyflow/react'

import type { BotConnection, Media } from '@/payload/payload-types'
import type { FlowLayoutPosition } from '@/lib/connections-flow-storage'

export const BOT_NODE_ID = 'bot'
export const STAT_RELAY_NODE_ID = 'stat-relay'

export const COL_BOT = 0
export const COL_RELAY = 340
export const COL_CONN = 680
export const NODE_GAP = 108

export type ConnectionNodeData = {
  connectionId: string
  displayName: string
  logoBackgroundColor: string
  logo: string | Media
  enabled: boolean
  relaying: boolean
  lastRelayAt: string | null
}

export type StatRelayNodeData = {
  active: boolean
  onAddConnection: () => void
}

export type BotNodeData = {
  name: string
  botId: string | null
  avatar: string | null
}

function connectionNodeId(connectionId: string) {
  return `connection-${connectionId}`
}

export function getDefaultPositions(connectionCount: number): FlowLayoutPosition[] {
  const relayY = Math.max(0, ((connectionCount - 1) * NODE_GAP) / 2)
  const positions: FlowLayoutPosition[] = [
    { id: BOT_NODE_ID, x: COL_BOT, y: relayY },
    { id: STAT_RELAY_NODE_ID, x: COL_RELAY, y: relayY },
  ]

  for (let i = 0; i < connectionCount; i++) {
    positions.push({
      id: `connection-slot-${i}`,
      x: COL_CONN,
      y: i * NODE_GAP,
    })
  }

  return positions
}

export function applyLayoutPositions(
  positions: FlowLayoutPosition[],
  connectionIds: string[],
): Map<string, { x: number; y: number }> {
  const map = new Map<string, { x: number; y: number }>()

  for (const pos of positions) {
    map.set(pos.id, { x: pos.x, y: pos.y })
  }

  const defaultPositions = getDefaultPositions(connectionIds.length)
  for (const def of defaultPositions) {
    if (!map.has(def.id)) {
      map.set(def.id, { x: def.x, y: def.y })
    }
  }

  connectionIds.forEach((id, index) => {
    const slotId = `connection-slot-${index}`
    const nodeId = connectionNodeId(id)
    const slotPos = map.get(slotId) ?? map.get(nodeId)
    if (slotPos) {
      map.set(nodeId, slotPos)
    } else {
      const fallback = defaultPositions.find((p) => p.id === slotId)
      if (fallback) map.set(nodeId, { x: fallback.x, y: fallback.y })
    }
  })

  return map
}

type BuildGraphArgs = {
  bot: BotNodeData
  statRelay: Omit<StatRelayNodeData, 'onAddConnection'>
  connections: Array<{
    id: string
    displayName: string
    logoBackgroundColor: string
    logo: ConnectionNodeData['logo']
    enabled: boolean
    relaying: boolean
    lastRelayAt: string | null
  }>
  savedLayout: FlowLayoutPosition[] | null
  onAddConnection: () => void
}

export function buildFlowGraph({
  bot,
  statRelay,
  connections,
  savedLayout,
  onAddConnection,
}: BuildGraphArgs): { nodes: Node[]; edges: Edge[] } {
  const connectionIds = connections.map((c) => c.id)
  const layout =
    savedLayout && savedLayout.length > 0
      ? applyLayoutPositions(savedLayout, connectionIds)
      : applyLayoutPositions(getDefaultPositions(connectionIds.length), connectionIds)

  const nodes: Node[] = [
    {
      id: BOT_NODE_ID,
      type: 'bot',
      position: layout.get(BOT_NODE_ID) ?? { x: COL_BOT, y: 0 },
      data: bot,
      draggable: true,
    },
    {
      id: STAT_RELAY_NODE_ID,
      type: 'statRelay',
      position: layout.get(STAT_RELAY_NODE_ID) ?? { x: COL_RELAY, y: 0 },
      data: { ...statRelay, onAddConnection },
      draggable: true,
    },
    ...connections.map((connection, index) => {
      const nodeId = connectionNodeId(connection.id)
      return {
        id: nodeId,
        type: 'connection',
        position:
          layout.get(nodeId) ??
          layout.get(`connection-slot-${index}`) ?? {
            x: COL_CONN,
            y: index * NODE_GAP,
          },
        data: {
          connectionId: connection.id,
          displayName: connection.displayName,
          logoBackgroundColor: connection.logoBackgroundColor,
          logo: connection.logo,
          enabled: connection.enabled,
          relaying: connection.relaying,
          lastRelayAt: connection.lastRelayAt,
        } satisfies ConnectionNodeData,
        draggable: true,
      }
    }),
  ]

  const edgeDefaults = {
    type: 'smoothstep' as const,
    style: { strokeDasharray: '6 4', stroke: 'var(--border)' },
    markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--muted-foreground)' },
  }

  const edges: Edge[] = [
    {
      id: 'edge-bot-relay',
      source: BOT_NODE_ID,
      target: STAT_RELAY_NODE_ID,
      ...edgeDefaults,
      animated: statRelay.active,
    },
    ...connections.map((connection) => ({
      id: `edge-relay-${connection.id}`,
      source: STAT_RELAY_NODE_ID,
      target: connectionNodeId(connection.id),
      ...edgeDefaults,
      animated: statRelay.active && connection.enabled,
    })),
  ]

  return { nodes, edges }
}

export function nodesToLayoutPositions(nodes: Node[]): FlowLayoutPosition[] {
  return nodes.map((node) => ({
    id: node.id,
    x: node.position.x,
    y: node.position.y,
  }))
}

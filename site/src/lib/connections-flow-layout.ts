import type { Edge, Node } from '@xyflow/react'
import { MarkerType } from '@xyflow/react'

import type { BotConnection, Media } from '@/payload/payload-types'

export type FlowLayoutPosition = {
  id: string
  x: number
  y: number
}

export function isFlowLayoutSane(positions: FlowLayoutPosition[]): boolean {
  return positions.every(
    (p) =>
      typeof p.id === 'string' &&
      p.id.length > 0 &&
      Number.isFinite(p.x) &&
      Number.isFinite(p.y),
  )
}

export function normalizeFlowLayout(value: unknown): FlowLayoutPosition[] | null {
  if (!Array.isArray(value) || value.length === 0) return null

  const positions: FlowLayoutPosition[] = []
  for (const entry of value) {
    if (
      typeof entry === 'object' &&
      entry !== null &&
      typeof (entry as FlowLayoutPosition).id === 'string' &&
      typeof (entry as FlowLayoutPosition).x === 'number' &&
      typeof (entry as FlowLayoutPosition).y === 'number'
    ) {
      positions.push({
        id: (entry as FlowLayoutPosition).id,
        x: (entry as FlowLayoutPosition).x,
        y: (entry as FlowLayoutPosition).y,
      })
    }
  }

  return isFlowLayoutSane(positions) ? positions : null
}

export function mergeNodePositions(
  nextNodes: Node[],
  currentNodes: Node[],
  savedLayout: FlowLayoutPosition[] | null,
  preferCurrentPositions: boolean,
): Node[] {
  const savedMap = new Map(savedLayout?.map((p) => [p.id, p]) ?? [])
  const currentMap = new Map(currentNodes.map((n) => [n.id, n]))

  return nextNodes.map((node) => {
    const current = currentMap.get(node.id)
    const savedPos = savedMap.get(node.id)

    if (preferCurrentPositions && current) {
      return { ...node, position: current.position }
    }
    if (savedPos) {
      return { ...node, position: { x: savedPos.x, y: savedPos.y } }
    }
    return node
  })
}

export const BOT_NODE_ID = 'bot'
export const STAT_RELAY_NODE_ID = 'stat-relay'

export const COL_BOT = 0
export const COL_RELAY = 340
export const COL_CONN = 680
export const FLOW_NODE_HEIGHT = 68
export const ROW_GAP = 40
export const NODE_GAP = FLOW_NODE_HEIGHT + ROW_GAP

export type ConnectionNodeData = {
  connectionId: string
  displayName: string
  logoBackgroundColor: string
  logo: string | Media
  enabled: boolean
  configured: boolean
  relaying: boolean
  lastRelayAt: string | null
}

export type StatRelayNodeData = {
  active: boolean
  internalId: string
  onAddConnection: () => void
}

export type BotNodeData = {
  name: string
  botId: string | null
  internalId: string
  avatar: string | null
}

function connectionNodeId(connectionId: string) {
  return `connection-${connectionId}`
}

export function getDefaultPositions(connectionCount: number): FlowLayoutPosition[] {
  // Keep bot, relay, and the first connection row on the same horizontal spine.
  const spineY = 0
  const positions: FlowLayoutPosition[] = [
    { id: BOT_NODE_ID, x: COL_BOT, y: spineY },
    { id: STAT_RELAY_NODE_ID, x: COL_RELAY, y: spineY },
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
    configured: boolean
    relaying: boolean
    lastRelayAt: string | null
  }>
  savedLayout: FlowLayoutPosition[] | null
  onAddConnection: () => void
  animationsEnabled?: boolean
}

export function buildFlowGraph({
  bot,
  statRelay,
  connections,
  savedLayout,
  onAddConnection,
  animationsEnabled = true,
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
          configured: connection.configured,
          relaying: connection.relaying,
          lastRelayAt: connection.lastRelayAt,
        } satisfies ConnectionNodeData,
        draggable: true,
      }
    }),
  ]

  const edgeDefaults = {
    type: 'smoothstep' as const,
    style: { strokeDasharray: '6 4', stroke: 'var(--muted-foreground)' },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: 'var(--muted-foreground)',
      width: 16,
      height: 16,
    },
  }

  const edges: Edge[] = [
    {
      id: 'edge-bot-relay',
      source: BOT_NODE_ID,
      target: STAT_RELAY_NODE_ID,
      ...edgeDefaults,
      animated: animationsEnabled && statRelay.active,
    },
    ...connections.map((connection) => ({
      id: `edge-relay-${connection.id}`,
      source: STAT_RELAY_NODE_ID,
      target: connectionNodeId(connection.id),
      ...edgeDefaults,
      animated:
        animationsEnabled &&
        statRelay.active &&
        connection.enabled &&
        connection.configured,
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

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { NodeMouseHandler, OnNodeDrag } from '@xyflow/react'
import {
  Background,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useConnectionsFlowLayoutSave } from '@/hooks/use-connections-flow-layout-save'
import { AddBotConnectionSheet } from '@/components/add-bot-connection-sheet'
import { BotConnectionSheet } from '@/components/bot-connection-sheet'
import { useBot } from '@/components/bot-context'
import { BotNode } from '@/components/connections-flow/nodes/bot-node'
import { ConnectionNode } from '@/components/connections-flow/nodes/connection-node'
import { StatRelayNode } from '@/components/connections-flow/nodes/stat-relay-node'
import type { BotConnectionForFlow, CatalogIntegration } from '@/components/bot-integrations-view'
import {
  buildFlowGraph,
  getDefaultPositions,
  mergeNodePositions,
  nodesToLayoutPositions,
  type FlowLayoutPosition,
} from '@/lib/connections-flow-layout'
import { useConnectionAnimationsPaused } from '@/hooks/use-connection-animations-paused'
import type { BotConnection, SupportedConnection } from '@/payload/payload-types'
import { Button } from '@/components/ui/button'

const nodeTypes = {
  bot: BotNode,
  statRelay: StatRelayNode,
  connection: ConnectionNode,
}

type Props = {
  catalog: CatalogIntegration[]
  botConnections: BotConnectionForFlow[]
  savedLayout: FlowLayoutPosition[] | null
}

function resolveIntegration(
  integration: BotConnection['integration'],
): SupportedConnection | null {
  if (typeof integration === 'object' && integration !== null && 'displayName' in integration) {
    return integration
  }
  return null
}

function FlowCanvas({ catalog, botConnections, savedLayout: initialSavedLayout }: Props) {
  const { bot } = useBot()
  const { fitView, setNodes, setEdges } = useReactFlow()
  const [addSheetOpen, setAddSheetOpen] = useState(false)
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null)
  const positionsDirtyRef = useRef(false)
  const shouldCenterViewRef = useRef(true)
  const savedLayoutRef = useRef(initialSavedLayout)
  const { persistLayout, isSavingLayout } = useConnectionsFlowLayoutSave(bot.id)
  const [animationsPaused] = useConnectionAnimationsPaused()
  const animationsEnabled = !animationsPaused

  useEffect(() => {
    savedLayoutRef.current = initialSavedLayout
    positionsDirtyRef.current = false
    shouldCenterViewRef.current = true
  }, [bot.id, initialSavedLayout])

  const selectedConnection = useMemo(
    () => botConnections.find((c) => c.id === selectedConnectionId) ?? null,
    [botConnections, selectedConnectionId],
  )

  const linkedIntegrationIds = useMemo(
    () =>
      new Set(
        botConnections.map((c) => {
          const integration = c.integration
          return typeof integration === 'string' ? integration : integration.id
        }),
      ),
    [botConnections],
  )

  const availableIntegrations = useMemo(
    () => catalog.filter((i) => !linkedIntegrationIds.has(i.id)),
    [catalog, linkedIntegrationIds],
  )

  const connectionNodes = useMemo(
    () =>
      botConnections
        .map((connection) => {
          const integration = resolveIntegration(connection.integration)
          if (!integration) return null
          return {
            id: connection.id,
            displayName: integration.displayName,
            logoBackgroundColor: integration.branding.logoBackgroundColor,
            logo: integration.branding.logo,
            enabled: connection.enabled !== false,
            configured: Boolean(connection.apiToken?.trim()),
            relaying: connection.relaying === true,
            lastRelayAt: connection.lastRelayAt ?? null,
          }
        })
        .filter((c): c is NonNullable<typeof c> => c !== null),
    [botConnections],
  )

  const connectionIdsKey = useMemo(
    () =>
      connectionNodes
        .map((c) => c.id)
        .sort()
        .join(','),
    [connectionNodes],
  )

  useEffect(() => {
    shouldCenterViewRef.current = true
  }, [connectionIdsKey])

  const buildGraph = useCallback(
    (savedLayout: FlowLayoutPosition[] | null) => {
      return buildFlowGraph({
        bot: {
          name: bot.name ?? 'Untitled bot',
          botId: bot.botId ?? null,
          internalId: bot.id,
          avatar: bot.avatar ?? null,
        },
        statRelay: {
          active: bot.active !== false,
          internalId: bot.id,
        },
        connections: connectionNodes,
        savedLayout,
        onAddConnection: () => setAddSheetOpen(true),
        animationsEnabled,
      })
    },
    [
      bot.active,
      bot.avatar,
      bot.botId,
      bot.id,
      bot.name,
      connectionNodes,
      animationsEnabled,
    ],
  )

  const initialGraph = useMemo(() => buildGraph(null), [buildGraph])

  const [nodes, setNodesState, onNodesChange] = useNodesState(initialGraph.nodes)
  const [edges, setEdgesState, onEdgesChange] = useEdgesState(initialGraph.edges)

  useEffect(() => {
    const saved = savedLayoutRef.current
    const graph = buildGraph(saved)

    setNodesState((current) =>
      mergeNodePositions(graph.nodes, current, saved, positionsDirtyRef.current),
    )
    setEdgesState(graph.edges)

    if (!shouldCenterViewRef.current) return

    shouldCenterViewRef.current = false
    requestAnimationFrame(() => {
      fitView({ padding: 0.25, duration: 200 })
    })
  }, [bot.id, buildGraph, setNodesState, setEdgesState, fitView])

  const handleAutoArrange = useCallback(() => {
    positionsDirtyRef.current = false
    savedLayoutRef.current = null
    persistLayout(null)
    const defaultLayout = getDefaultPositions(connectionNodes.length)
    const graph = buildFlowGraph({
      bot: {
        name: bot.name ?? 'Untitled bot',
        botId: bot.botId ?? null,
        internalId: bot.id,
        avatar: bot.avatar ?? null,
      },
      statRelay: {
        active: bot.active !== false,
        internalId: bot.id,
      },
      connections: connectionNodes,
      savedLayout: defaultLayout,
      onAddConnection: () => setAddSheetOpen(true),
      animationsEnabled,
    })
    setNodes(graph.nodes)
    setEdges(graph.edges)
    requestAnimationFrame(() => {
      fitView({ padding: 0.25, duration: 300 })
    })
  }, [bot, connectionNodes, fitView, setNodes, setEdges, animationsEnabled, persistLayout])

  const nodesRef = useRef(nodes)
  nodesRef.current = nodes

  const handleNodeDragStop = useCallback<OnNodeDrag>(
    (_event, _node, draggedNodes) => {
      const draggedPositions = new Map(draggedNodes.map((node) => [node.id, node.position]))
      const mergedNodes = nodesRef.current.map((node) => {
        const position = draggedPositions.get(node.id)
        return position ? { ...node, position } : node
      })
      const sourceNodes = mergedNodes.length > 0 ? mergedNodes : draggedNodes
      if (sourceNodes.length === 0) return

      const positions = nodesToLayoutPositions(sourceNodes)
      positionsDirtyRef.current = true
      savedLayoutRef.current = positions
      persistLayout(positions)
    },
    [persistLayout],
  )

  const handleNodeClick: NodeMouseHandler = useCallback((_event, node) => {
    if (node.type !== 'connection') return
    const connectionId = (node.data as { connectionId?: string }).connectionId
    if (connectionId) {
      setSelectedConnectionId(connectionId)
    }
  }, [])

  const connectionSummary = useMemo(() => {
    const configuredCount = connectionNodes.filter((c) => c.configured).length
    const unconfiguredCount = connectionNodes.filter((c) => !c.configured).length
    const activeCount = connectionNodes.filter((c) => c.enabled).length

    const parts: string[] = []
    if (configuredCount > 0) parts.push(`${configuredCount} configured`)
    if (unconfiguredCount > 0) parts.push(`${unconfiguredCount} unconfigured`)
    parts.push(`${activeCount} active`)

    return parts.join(' · ')
  }, [connectionNodes])

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll
        zoomOnScroll
        minZoom={0.4}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        onNodeDragStop={handleNodeDragStop}
        onNodeClick={handleNodeClick}
        className="!h-full !w-full bg-background [&_.react-flow__edge-path]:stroke-muted-foreground"
      >
        <Background gap={20} size={1} color="var(--pattern-dot)" />
        <Panel position="top-left" className="!m-4 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium text-foreground">Connections</p>
            {isSavingLayout ? (
              <p className="text-xs text-muted-foreground">Saving layout…</p>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">{connectionSummary}</p>
        </Panel>
        <Panel position="top-right" className="!m-4 flex gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setAddSheetOpen(true)}>
            Add connection
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={handleAutoArrange}>
            Auto arrange
          </Button>
        </Panel>
      </ReactFlow>
      <AddBotConnectionSheet
        open={addSheetOpen}
        onOpenChange={setAddSheetOpen}
        botId={bot.id}
        availableIntegrations={availableIntegrations}
      />
      <BotConnectionSheet
        open={selectedConnectionId !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedConnectionId(null)
        }}
        connection={selectedConnection}
      />
    </div>
  )
}

export function BotConnectionsFlow(props: Props) {
  return (
    <ReactFlowProvider>
      <FlowCanvas {...props} />
    </ReactFlowProvider>
  )
}

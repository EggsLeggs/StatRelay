'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { NodeMouseHandler } from '@xyflow/react'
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
  nodesToLayoutPositions,
} from '@/lib/connections-flow-layout'
import { clearFlowLayout, getFlowLayout, saveFlowLayout } from '@/lib/connections-flow-storage'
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
}

function resolveIntegration(
  integration: BotConnection['integration'],
): SupportedConnection | null {
  if (typeof integration === 'object' && integration !== null && 'displayName' in integration) {
    return integration
  }
  return null
}

function FlowCanvas({ catalog, botConnections }: Props) {
  const { bot } = useBot()
  const { fitView, setNodes, setEdges, getNodes } = useReactFlow()
  const [addSheetOpen, setAddSheetOpen] = useState(false)
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null)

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
            relaying: connection.relaying === true,
            lastRelayAt: connection.lastRelayAt ?? null,
          }
        })
        .filter((c): c is NonNullable<typeof c> => c !== null),
    [botConnections],
  )

  const buildGraph = useCallback(
    (savedLayout: ReturnType<typeof getFlowLayout>) => {
      return buildFlowGraph({
        bot: {
          name: bot.name ?? 'Untitled bot',
          botId: bot.botId ?? null,
          avatar: bot.avatar ?? null,
        },
        statRelay: {
          active: bot.active !== false,
        },
        connections: connectionNodes,
        savedLayout,
        onAddConnection: () => setAddSheetOpen(true),
      })
    },
    [bot, connectionNodes],
  )

  const initialGraph = useMemo(() => buildGraph(null), [buildGraph])

  const [nodes, setNodesState, onNodesChange] = useNodesState(initialGraph.nodes)
  const [edges, setEdgesState, onEdgesChange] = useEdgesState(initialGraph.edges)

  useEffect(() => {
    const saved = getFlowLayout(bot.id)
    const graph = buildGraph(saved)
    setNodesState(graph.nodes)
    setEdgesState(graph.edges)
    requestAnimationFrame(() => {
      fitView({ padding: 0.25, duration: 200 })
    })
  }, [bot.id, buildGraph, fitView, setNodesState, setEdgesState])

  const handleAutoArrange = useCallback(() => {
    clearFlowLayout(bot.id)
    const defaultLayout = getDefaultPositions(connectionNodes.length)
    const graph = buildFlowGraph({
      bot: {
        name: bot.name ?? 'Untitled bot',
        botId: bot.botId ?? null,
        avatar: bot.avatar ?? null,
      },
      statRelay: {
        active: bot.active !== false,
      },
      connections: connectionNodes,
      savedLayout: defaultLayout,
      onAddConnection: () => setAddSheetOpen(true),
    })
    setNodes(graph.nodes)
    setEdges(graph.edges)
    requestAnimationFrame(() => {
      fitView({ padding: 0.25, duration: 300 })
    })
  }, [bot, connectionNodes, fitView, setNodes, setEdges])

  const handleNodeDragStop = useCallback(() => {
    saveFlowLayout(bot.id, nodesToLayoutPositions(getNodes()))
  }, [bot.id, getNodes])

  const handleNodeClick: NodeMouseHandler = useCallback((_event, node) => {
    if (node.type !== 'connection') return
    const connectionId = (node.data as { connectionId?: string }).connectionId
    if (connectionId) {
      setSelectedConnectionId(connectionId)
    }
  }, [])

  const activeCount = connectionNodes.filter((c) => c.enabled).length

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
          <p className="text-xs font-medium text-foreground">Connections</p>
          <p className="text-xs text-muted-foreground">
            {botConnections.length} configured · {activeCount} active
          </p>
        </Panel>
        <Panel position="top-right" className="!m-4">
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

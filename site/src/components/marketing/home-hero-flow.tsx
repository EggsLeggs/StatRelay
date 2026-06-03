'use client'

import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { heroFlowNodeTypes } from '@/components/marketing/home-hero-flow-nodes'
import { buildHomeHeroFlowGraph } from '@/lib/home-hero-flow-graph'
import { cn } from '@/lib/utils'

const FLOW_HEIGHT = 'h-[300px] sm:h-[340px] md:h-[380px]'

function HeroFlowCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { fitView } = useReactFlow()
  const initialGraph = useMemo(() => buildHomeHeroFlowGraph(), [])
  const [nodes, , onNodesChange] = useNodesState(initialGraph.nodes)
  const [edges, , onEdgesChange] = useEdgesState(initialGraph.edges)

  const centerDiagram = useCallback(() => {
    void fitView({ padding: 0.1, duration: 200, maxZoom: 1.35, minZoom: 0.25 })
  }, [fitView])

  const handleInit = useCallback(() => {
    requestAnimationFrame(centerDiagram)
  }, [centerDiagram])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const observer = new ResizeObserver(() => {
      if (el.clientHeight > 0 && el.clientWidth > 0) {
        centerDiagram()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [centerDiagram])

  return (
    <div ref={containerRef} className={cn('w-full', FLOW_HEIGHT)}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onInit={handleInit}
        nodeTypes={heroFlowNodeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag={false}
        panOnScroll={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
        style={{ width: '100%', height: '100%' }}
        className="home-hero-flow bg-transparent [&_.react-flow__edge-path]:stroke-muted-foreground"
      />
    </div>
  )
}

type Props = {
  className?: string
}

export function HomeHeroFlow({ className }: Props) {
  return (
    <div className={cn('mx-auto w-full max-w-5xl', FLOW_HEIGHT, className)} aria-hidden>
      <ReactFlowProvider>
        <HeroFlowCanvas />
      </ReactFlowProvider>
    </div>
  )
}

import { useEffect } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import type {
  RoadmapFlowNodeData,
  RoadmapFlowEdgeData,
} from '../mappers/roadmapViewFlowMapper'
import { ViewNode } from './ViewNode'
import {
  ROADMAP_CANVAS_HEIGHT,
  ROADMAP_NODE_TYPE_VIEW,
} from '../constants/roadmapViewStyles'

type RFNode = Node<RoadmapFlowNodeData>
type RFEdge = Edge<RoadmapFlowEdgeData>

interface RoadmapFlowViewProps {
  nodes: RFNode[]
  edges: RFEdge[]
}

export function RoadmapFlowView({
  nodes,
  edges,
}: RoadmapFlowViewProps): React.ReactElement {
  const [internalNodes, setInternalNodes, onNodesChange] =
    useNodesState<RFNode>(nodes)

  const [internalEdges, setInternalEdges, onEdgesChange] =
    useEdgesState<RFEdge>(edges)

  useEffect(() => {
    setInternalNodes(nodes)
  }, [nodes, setInternalNodes])

  useEffect(() => {
    setInternalEdges(edges)
  }, [edges, setInternalEdges])

  const nodeTypes = {
    [ROADMAP_NODE_TYPE_VIEW]: ViewNode,
  }

  return (
    <div className="roadmap-flow-view-container" style={{ height: ROADMAP_CANVAS_HEIGHT }}>
      <ReactFlow
        nodes={internalNodes}
        edges={internalEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag={true}
        zoomOnScroll={true}
        zoomOnPinch={true}
      >
        <Background />
        <Controls />
        <MiniMap position="bottom-left" />
      </ReactFlow>
    </div>
  )
}

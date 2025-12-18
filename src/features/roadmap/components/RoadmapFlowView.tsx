import { useEffect, useState, useRef, useCallback } from 'react'
import {
  ReactFlow,
  Controls,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import type {
  RoadmapFlowNodeData,
  RoadmapFlowEdgeData,
} from '../mappers/roadmapViewFlowMapper'
import { ViewNode } from './ViewNode'
import { NodeDetailModal } from './NodeDetailModal'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ROADMAP_CANVAS_HEIGHT,
  ROADMAP_NODE_TYPE_VIEW,
} from '../constants/roadmapViewStyles'

type RFNode = Node<RoadmapFlowNodeData>
type RFEdge = Edge<RoadmapFlowEdgeData>

interface RoadmapFlowViewProps {
  nodes: RFNode[]
  edges: RFEdge[]
  roadmapName?: string
  roadmapId: number
}

// Component con để điều khiển fitView chỉ một lần
function FitViewOnce({ nodes }: { nodes: RFNode[] }) {
  const { fitView } = useReactFlow()
  const hasFitted = useRef(false)

  useEffect(() => {
    if (nodes.length > 0 && !hasFitted.current) {
      // Chờ một chút để đảm bảo nodes đã được render
      const timer = setTimeout(() => {
        fitView({ padding: 0.1, maxZoom: 1 })
        hasFitted.current = true
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [nodes, fitView])

  return null
}

export function RoadmapFlowView({
  nodes,
  edges,
  roadmapId,
}: RoadmapFlowViewProps): React.ReactElement {
  const [internalNodes, setInternalNodes, onNodesChange] =
    useNodesState<RFNode>(nodes)

  const [internalEdges, setInternalEdges, onEdgesChange] =
    useEdgesState<RFEdge>(edges)

  const [selectedNode, setSelectedNode] = useState<RoadmapFlowNodeData | null>(null)
  const [selectedNodeKey, setSelectedNodeKey] = useState<string | undefined>(undefined)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setInternalNodes(nodes)
  }, [nodes, setInternalNodes])

  useEffect(() => {
    setInternalEdges(edges)
  }, [edges, setInternalEdges])

  const handleNodeClick = (_event: React.MouseEvent, node: RFNode) => {
    setSelectedNode(node.data)
    setSelectedNodeKey(node.id)

    const searchParams = new URLSearchParams(location.search)
    searchParams.set('node', node.id)
    navigate({ pathname: location.pathname, search: searchParams.toString() })
  }

  const handleCloseModal = () => {
    setSelectedNode(null)
    setSelectedNodeKey(undefined)

    const searchParams = new URLSearchParams(location.search)
    searchParams.delete('node')
    navigate({ pathname: location.pathname, search: searchParams.toString() })
  }

  const openNodeFromUrl = useCallback(() => {
    const searchParams = new URLSearchParams(location.search)
    const nodeId = searchParams.get('node')
    if (nodeId) {
      const node = internalNodes.find((n) => n.id === nodeId)
      if (node) {
        setSelectedNode(node.data)
        setSelectedNodeKey(node.id)
      }
    }
  }, [internalNodes, location.search])

  useEffect(() => {
    openNodeFromUrl()
  }, [openNodeFromUrl])

  const nodeTypes = {
    [ROADMAP_NODE_TYPE_VIEW]: ViewNode,
  }

  return (
    <>
      <div className="roadmap-flow-view-container" style={{ height: ROADMAP_CANVAS_HEIGHT }}>
        <ReactFlow
          nodes={internalNodes}
          edges={internalEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          nodeTypes={nodeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={true}
          panOnDrag={true}
          zoomOnScroll={true}
          zoomOnPinch={true}
          panOnScroll={true}
        >
          <Controls />
          <FitViewOnce nodes={internalNodes} />
        </ReactFlow>
      </div>
      <NodeDetailModal 
        node={selectedNode} 
        nodeKey={selectedNodeKey} 
        roadmapId={roadmapId}
        onClose={handleCloseModal} 
      />
    </>
  )
}

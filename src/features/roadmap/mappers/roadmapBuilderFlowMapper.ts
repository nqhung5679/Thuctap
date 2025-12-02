import type { Node, Edge } from '@xyflow/react'
import type {
  RoadmapBuilderApiData,
  RoadmapBuilderApiNode,
  RoadmapBuilderApiEdge,
} from '../types'
import {
  ROADMAP_EDGE_COLOR,
  ROADMAP_EDGE_DASHARRAY_PARENT_CHILD,
  type RoadmapFlowNodeKind,
} from '../constants/roadmapBuilderStyles'

export type RoadmapFlowEdgeKind = 'same-level' | 'parent-child'

export type RoadmapFlowNodeData = {
  label: string
  name: string
  description: string
  nodeType: string
  nodeKind: RoadmapFlowNodeKind
  parentNodeKey: string | null
  rawDataJson: Record<string, unknown> | null
}

export type RoadmapFlowEdgeData = {
  edgeType: string
  edgeKind: RoadmapFlowEdgeKind
  rawDataJson: Record<string, unknown> | null
}

export interface RoadmapFlowModel {
  nodes: Node<RoadmapFlowNodeData>[]
  edges: Edge<RoadmapFlowEdgeData>[]
}

export function mapApiRoadmapToFlowModel(
  apiData: RoadmapBuilderApiData
): RoadmapFlowModel {
  const nodes = mapApiNodesToFlowNodes(apiData.nodes)
  const nodeKindByKey = new Map<string, RoadmapFlowNodeKind>(
    nodes.map((node) => [node.id, node.data.nodeKind])
  )
  const edges = mapApiEdgesToFlowEdges(apiData.edges, nodeKindByKey)

  return { nodes, edges }
}

function mapApiNodesToFlowNodes(
  apiNodes: RoadmapBuilderApiNode[]
): Node<RoadmapFlowNodeData>[] {
  return apiNodes.map<Node<RoadmapFlowNodeData>>((apiNode) => {
    const rawNodeType = apiNode.node_type ?? ''
    const nodeKind = mapNodeTypeToNodeKind(rawNodeType)

    return {
      id: apiNode.node_key,
      position: {
        x: apiNode.position_x,
        y: apiNode.position_y,
      },
      type: 'viewNode',
      data: {
        label: apiNode.name,
        name: apiNode.name,
        description: apiNode.description,
        nodeType: rawNodeType,
        nodeKind,
        parentNodeKey: apiNode.parent_node_key,
        rawDataJson: apiNode.data_json ?? null,
      },
    }
  })
}

function mapApiEdgesToFlowEdges(
  apiEdges: RoadmapBuilderApiEdge[],
  nodeKindByKey: Map<string, RoadmapFlowNodeKind>
): Edge<RoadmapFlowEdgeData>[] {
  return apiEdges.map<Edge<RoadmapFlowEdgeData>>((apiEdge) => {
    const sourceKind = nodeKindByKey.get(apiEdge.source_node_key) ?? 'child'
    const targetKind = nodeKindByKey.get(apiEdge.target_node_key) ?? 'child'
    const edgeKind: RoadmapFlowEdgeKind =
      sourceKind === targetKind ? 'same-level' : 'parent-child'
    const isParentChild = edgeKind === 'parent-child'

    return {
      id: apiEdge.edge_key,
      source: apiEdge.source_node_key,
      target: apiEdge.target_node_key,
      type: 'smoothstep',
      style: {
        stroke: ROADMAP_EDGE_COLOR,
        ...(isParentChild
          ? { strokeDasharray: ROADMAP_EDGE_DASHARRAY_PARENT_CHILD }
          : {}),
      },
      data: {
        edgeType: apiEdge.edge_type ?? 'smoothstep',
        edgeKind,
        rawDataJson: apiEdge.data_json ?? null,
      },
    }
  })
}

function mapNodeTypeToNodeKind(
  nodeType?: string | null
): RoadmapFlowNodeKind {
  const normalized = (nodeType ?? '').toLowerCase().trim()
  if (normalized === 'parent') {
    return 'parent'
  }
  return 'child'
}

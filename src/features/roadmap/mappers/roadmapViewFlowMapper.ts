import type { Node, Edge } from '@xyflow/react'
import type {
  RoadmapViewApiData,
  RoadmapViewApiNode,
  RoadmapViewApiEdge,
} from '../types'
import {
  ROADMAP_EDGE_COLOR,
  ROADMAP_EDGE_DASHARRAY_PARENT_CHILD,
  ROADMAP_NODE_TYPE_VIEW,
  ROADMAP_EDGE_TYPE_SMOOTHSTEP,
  ROADMAP_NODE_KIND_PARENT,
  ROADMAP_NODE_KIND_CHILD,
  ROADMAP_EDGE_KIND_SAME_LEVEL,
  ROADMAP_EDGE_KIND_PARENT_CHILD,
  type RoadmapFlowNodeKind,
  type RoadmapFlowEdgeKind,
} from '../constants/roadmapViewStyles'

export type RoadmapFlowNodeData = {
  label: string
  name: string
  description: string
  nodeType: string
  nodeKind: RoadmapFlowNodeKind
  parentNodeKey: string | null
  rawDataJson: Record<string, unknown> | null
  assessmentOverview?: import('../types').AssessmentOverviewApiData | null // Assessment overview from API
}

export type RoadmapFlowEdgeData = {
  edgeType: string
  edgeKind: RoadmapFlowEdgeKind
  rawDataJson: Record<string, unknown> | null
}

export type { RoadmapFlowEdgeKind }

export interface RoadmapFlowModel {
  nodes: Node<RoadmapFlowNodeData>[]
  edges: Edge<RoadmapFlowEdgeData>[]
}

export function mapApiRoadmapToFlowModel(
  apiData: RoadmapViewApiData
): RoadmapFlowModel {
  const nodes = mapApiNodesToFlowNodes(apiData.nodes)
  const nodeKindByKey = new Map<string, RoadmapFlowNodeKind>(
    nodes.map((node) => [node.id, node.data.nodeKind])
  )
  const edges = mapApiEdgesToFlowEdges(apiData.edges, nodeKindByKey)

  return { nodes, edges }
}

function mapApiNodesToFlowNodes(
  apiNodes: RoadmapViewApiNode[]
): Node<RoadmapFlowNodeData>[] {
  return apiNodes.map<Node<RoadmapFlowNodeData>>((apiNode) => {
    // Debug: Log first node to see API response structure
    if (apiNodes.indexOf(apiNode) === 0) {
      console.log('[RoadmapViewFlowMapper] Sample API node:', apiNode)
      console.log('[RoadmapViewFlowMapper] Assessment overview keys:', 
        apiNode.assessmentOverview ? Object.keys(apiNode.assessmentOverview) : 'none',
        (apiNode as any).assessment_overview ? Object.keys((apiNode as any).assessment_overview) : 'none')
    }
    
    const rawNodeType = apiNode.node_type ?? ''
    const nodeKind = mapNodeTypeToNodeKind(rawNodeType)

    return {
      id: apiNode.node_key,
      position: {
        x: apiNode.position_x,
        y: apiNode.position_y,
      },
      type: ROADMAP_NODE_TYPE_VIEW,
      data: {
        label: apiNode.name,
        name: apiNode.name,
        description: apiNode.description,
        nodeType: rawNodeType,
        nodeKind,
        parentNodeKey: apiNode.parent_node_key,
        rawDataJson: apiNode.data_json ?? null,
        // Support both camelCase and snake_case from API (backend uses @JsonProperty("assessment_overview"))
        assessmentOverview: apiNode.assessmentOverview ?? (apiNode as any).assessment_overview ?? null,
      },
    }
  })
}

function mapApiEdgesToFlowEdges(
  apiEdges: RoadmapViewApiEdge[],
  nodeKindByKey: Map<string, RoadmapFlowNodeKind>
): Edge<RoadmapFlowEdgeData>[] {
  return apiEdges.map<Edge<RoadmapFlowEdgeData>>((apiEdge) => {
    const sourceKind = nodeKindByKey.get(apiEdge.source_node_key) ?? ROADMAP_NODE_KIND_CHILD
    const targetKind = nodeKindByKey.get(apiEdge.target_node_key) ?? ROADMAP_NODE_KIND_CHILD
    const edgeKind: RoadmapFlowEdgeKind =
      sourceKind === targetKind ? ROADMAP_EDGE_KIND_SAME_LEVEL : ROADMAP_EDGE_KIND_PARENT_CHILD
    const isParentChild = edgeKind === ROADMAP_EDGE_KIND_PARENT_CHILD

    // Read edge styles from data_json
    const styleData = (apiEdge.data_json ?? {}) as Record<string, any>
    
    // Stroke color from data_json or default
    const strokeColor = styleData.strokeColor ?? styleData.color ?? ROADMAP_EDGE_COLOR
    
    // Stroke width (thickness)
    const strokeWidth = styleData.thickness ?? styleData.strokeWidth ?? 1
    
    // Opacity (0-1 or 0-100)
    const opacity = styleData.opacity !== undefined 
      ? (styleData.opacity > 1 ? styleData.opacity / 100 : styleData.opacity)
      : 1
    
    // Pattern (solid or dashed)
    const pattern = styleData.pattern ?? (isParentChild ? 'dashed' : 'solid')
    const isDashed = pattern === 'dashed' || pattern === 'Dashed'
    
    // Build stroke style
    const strokeStyle: Record<string, string | number> = {
      stroke: strokeColor,
      strokeWidth: `${strokeWidth}px`,
      opacity,
      ...(isDashed || isParentChild
        ? { strokeDasharray: styleData.strokeDasharray ?? ROADMAP_EDGE_DASHARRAY_PARENT_CHILD }
        : {}),
    }

    return {
      id: apiEdge.edge_key,
      source: apiEdge.source_node_key,
      target: apiEdge.target_node_key,
      sourceHandle: apiEdge.source_handle ?? undefined,
      targetHandle: apiEdge.target_handle ?? undefined,
      type: apiEdge.edge_type ?? ROADMAP_EDGE_TYPE_SMOOTHSTEP,
      style: strokeStyle,
      data: {
        edgeType: apiEdge.edge_type ?? ROADMAP_EDGE_TYPE_SMOOTHSTEP,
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
  if (normalized === ROADMAP_NODE_KIND_PARENT) {
    return ROADMAP_NODE_KIND_PARENT
  }
  return ROADMAP_NODE_KIND_CHILD
}


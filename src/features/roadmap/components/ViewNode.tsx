import { memo } from 'react'
import { Handle, Position, type NodeProps, type Node, type Edge } from '@xyflow/react'
import type {
  RoadmapFlowNodeData,
  RoadmapFlowEdgeData,
} from '../mappers/roadmapBuilderFlowMapper'
import {
  ROADMAP_NODE_FONT_FAMILY,
  getNodeSize,
  getNodeColors,
} from '../constants/roadmapBuilderStyles'

type RFNode = Node<RoadmapFlowNodeData>
type RFEdge = Edge<RoadmapFlowEdgeData>

export const ViewNode = memo(function ViewNode(props: NodeProps<RFNode>) {
  const { data } = props

  const { minWidth, maxWidth, minHeight } = getNodeSize(data.nodeKind)
  const { backgroundColor, textColor } = getNodeColors(data.nodeKind)

  return (
    <div
      className={[
        'view-node',
        `view-node--${data.nodeKind}`,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        minWidth,
        maxWidth,
        minHeight,
        fontFamily: ROADMAP_NODE_FONT_FAMILY,
        backgroundColor,
        color: textColor,
      }}
    >
      <Handle type="target" position={Position.Top} />

      <div className="view-node-label">
        {data.label || data.name || (data.nodeKind === 'parent' ? 'Name' : 'Sub name')}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
})

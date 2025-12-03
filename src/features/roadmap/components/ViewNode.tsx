import { memo } from 'react'
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import type {
  RoadmapFlowNodeData,
} from '../mappers/roadmapViewFlowMapper'
import {
  ROADMAP_NODE_FONT_FAMILY,
  getNodeSize,
  getNodeColors,
} from '../constants/roadmapViewStyles'
import { ROADMAP_MESSAGES } from '../constants/messages'

type RFNode = Node<RoadmapFlowNodeData>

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
        {data.label || data.name || (data.nodeKind === 'parent' ? ROADMAP_MESSAGES.NODE_DEFAULT_LABEL.PARENT : ROADMAP_MESSAGES.NODE_DEFAULT_LABEL.CHILD)}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
})

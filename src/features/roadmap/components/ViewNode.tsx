import { memo } from 'react'
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import type {
  RoadmapFlowNodeData,
} from '../mappers/roadmapViewFlowMapper'
import {
  ROADMAP_NODE_FONT_FAMILY,
  ROADMAP_NODE_KIND_PARENT,
  getNodeSize,
  getNodeColors,
} from '../constants/roadmapViewStyles'
import { ROADMAP_MESSAGES } from '../constants/messages'
import { getIconComponent } from '../utils/iconMapper'

type RFNode = Node<RoadmapFlowNodeData>

export const ViewNode = memo(function ViewNode(props: NodeProps<RFNode>) {
  const { data } = props

  const { minWidth, maxWidth, minHeight } = getNodeSize(data.nodeKind)
  const defaultColors = getNodeColors(data.nodeKind)
  const styleData = (data.rawDataJson ?? {}) as Record<string, any>
  const backgroundColor = styleData.bg ?? defaultColors.backgroundColor
  const textColor = styleData.text ?? defaultColors.textColor
  const borderRadius = styleData.radius ?? 8

  const iconName = data.rawDataJson?.icon as string | undefined
  const IconComponent = getIconComponent(iconName)
  const hasIcon = Boolean(IconComponent)

  return (
    <div
      className={[
        'view-node',
        `view-node--${data.nodeKind}`,
        hasIcon && 'view-node--with-icon',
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
        borderRadius: `${borderRadius}px`,
      }}
    >
      <Handle type="target" position={Position.Top} />

      <div className="view-node-content">
        {hasIcon && IconComponent && (
          <div className="view-node-icon" title={iconName || ''}>
            <IconComponent />
          </div>
        )}
        <div className="view-node-label">
          {data.label ||
            data.name ||
            (data.nodeKind === ROADMAP_NODE_KIND_PARENT
              ? ROADMAP_MESSAGES.NODE_DEFAULT_LABEL.PARENT
              : ROADMAP_MESSAGES.NODE_DEFAULT_LABEL.CHILD)}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
})

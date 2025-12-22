import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import type { NodeProps, Node } from '@xyflow/react'
import { CheckCircleOutlined, FileTextOutlined, CommentOutlined } from '@ant-design/icons'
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
  
  // Appearance
  const backgroundColor = styleData.bg ?? styleData.fillColor ?? defaultColors.backgroundColor
  const textColor = styleData.text ?? styleData.fontColor ?? defaultColors.textColor
  const borderRadius = styleData.radius ?? 8
  
  // Dimensions
  const width = styleData.width ?? undefined
  const height = styleData.height ?? undefined
  
  // Border
  const borderColor = styleData.borderColor ?? styleData.border?.color
  const borderWidth = styleData.borderWidth ?? styleData.border?.width ?? 0
  const borderStyle = styleData.borderStyle ?? styleData.border?.style ?? 'solid'
  
  // Typography
  const fontFamily = styleData.fontFamily ?? ROADMAP_NODE_FONT_FAMILY
  const fontSize = styleData.fontSize ?? styleData.font?.size
  const fontWeight = styleData.fontWeight ?? (styleData.font?.bold ? 'bold' : 'normal')
  const fontStyle = styleData.fontStyle ?? (styleData.font?.italic ? 'italic' : 'normal')
  
  // Shadow
  const enableShadow = styleData.enableShadow ?? styleData.shadow?.enable ?? false
  const shadowColor = styleData.shadowColor ?? styleData.shadow?.color ?? 'rgba(0, 0, 0, 0.1)'
  const shadowBlur = styleData.shadowBlur ?? styleData.shadow?.blur ?? 4
  const shadowOffsetX = styleData.shadowOffsetX ?? styleData.shadow?.offsetX ?? 0
  const shadowOffsetY = styleData.shadowOffsetY ?? styleData.shadow?.offsetY ?? 2
  
  const iconName = data.rawDataJson?.icon as string | undefined
  const IconComponent = getIconComponent(iconName)
  const hasIcon = Boolean(IconComponent)

  // Check if node has assessment (only show if assessmentOverview exists and has valid assessment data)
  const hasAssessment = Boolean(
    data.assessmentOverview && 
    data.assessmentOverview.assessment && 
    data.assessmentOverview.assessment.id &&
    typeof data.assessmentOverview.assessment.id === 'number'
  )
  
  // Check if node has resources
  const hasResources = Boolean(data.resources && data.resources.length > 0)
  
  // Check if node has comments (we'll show icon if node can have comments)
  // Note: Comment count would need to be fetched separately or added to node data
  const hasComments = true // Always show comment icon (can be enhanced to check actual count later)
  
  // Build border style string
  const borderStyleString = borderWidth > 0 
    ? `${borderWidth}px ${borderStyle} ${borderColor || 'transparent'}`
    : 'none'
  
  // Build shadow style string
  const shadowStyleString = enableShadow
    ? `${shadowOffsetX}px ${shadowOffsetY}px ${shadowBlur}px ${shadowColor}`
    : 'none'

  // Handle style - hidden in view mode but needed for edges to connect
  // Positioned on the edge of the node, not outside
  const getHandleStyle = (position: Position) => {
    const commonStyle = {
      width: 10,
      height: 10,
      zIndex: 10,
      position: 'absolute' as const,
      borderRadius: '50%',
      background: '#fff',
      border: '1px solid #777',
      opacity: 0, // Hidden but still functional for edges
      pointerEvents: 'none' as const,
    }

    switch (position) {
      case Position.Top:
        // Position on top edge, centered horizontally
        return { ...commonStyle, top: 0, left: '50%', transform: 'translate(-50%, 0)' }
      case Position.Bottom:
        // Position on bottom edge, centered horizontally
        return { ...commonStyle, bottom: 0, left: '50%', transform: 'translate(-50%, 0)' }
      case Position.Left:
        // Position on left edge, centered vertically
        return { ...commonStyle, left: 0, top: '50%', transform: 'translate(0, -50%)' }
      case Position.Right:
        // Position on right edge, centered vertically
        return { ...commonStyle, right: 0, top: '50%', transform: 'translate(0, -50%)' }
      default:
        return commonStyle
    }
  }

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
        ...(width && { width: `${width}px` }),
        ...(height && { height: `${height}px` }),
        minWidth: width ? undefined : minWidth,
        maxWidth: width ? undefined : maxWidth,
        minHeight: height ? undefined : minHeight,
        fontFamily,
        ...(fontSize && { fontSize: `${fontSize}px` }),
        fontWeight,
        fontStyle,
        backgroundColor,
        color: textColor,
        borderRadius: `${borderRadius}px`,
        border: borderStyleString,
        boxShadow: shadowStyleString,
      }}
      >
      {/* Handles hidden but present for edges to connect */}
      <Handle type="target" position={Position.Top} id="top" style={getHandleStyle(Position.Top)} />
      <Handle type="source" position={Position.Top} id="top" style={getHandleStyle(Position.Top)} />
      <Handle type="target" position={Position.Right} id="right" style={getHandleStyle(Position.Right)} />
      <Handle type="source" position={Position.Right} id="right" style={getHandleStyle(Position.Right)} />
      <Handle type="target" position={Position.Bottom} id="bottom" style={getHandleStyle(Position.Bottom)} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={getHandleStyle(Position.Bottom)} />
      <Handle type="target" position={Position.Left} id="left" style={getHandleStyle(Position.Left)} />
      <Handle type="source" position={Position.Left} id="left" style={getHandleStyle(Position.Left)} />
      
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
      
      {/* Resource indicators in top-right corner */}
      {(hasAssessment || hasResources || hasComments) && (
        <div className="view-node-resource-indicators">
          {hasAssessment && (
            <div className="view-node-resource-icon" title="Assessment">
              <CheckCircleOutlined />
            </div>
          )}
          {hasResources && (
            <div className="view-node-resource-icon" title="Resources">
              <FileTextOutlined />
            </div>
          )}
          {hasComments && (
            <div className="view-node-resource-icon" title="Comments">
              <CommentOutlined />
            </div>
          )}
        </div>
      )}
    </div>
  )
})

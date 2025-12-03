export type RoadmapFlowNodeKind = 'parent' | 'child'
export type RoadmapFlowEdgeKind = 'same-level' | 'parent-child'

export const ROADMAP_NODE_TYPE_VIEW = 'viewNode'
export const ROADMAP_EDGE_TYPE_SMOOTHSTEP = 'smoothstep'

export const ROADMAP_NODE_KIND_PARENT: RoadmapFlowNodeKind = 'parent'
export const ROADMAP_NODE_KIND_CHILD: RoadmapFlowNodeKind = 'child'

export const ROADMAP_EDGE_KIND_SAME_LEVEL: RoadmapFlowEdgeKind = 'same-level'
export const ROADMAP_EDGE_KIND_PARENT_CHILD: RoadmapFlowEdgeKind = 'parent-child'

export const ROADMAP_CANVAS_HEIGHT = 'calc(100vh - 120px)'

export const ROADMAP_EDGE_COLOR = '#0d8b9cff'
export const ROADMAP_EDGE_DASHARRAY_PARENT_CHILD = '4 2'

export const ROADMAP_NODE_FONT_FAMILY =
  "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"

export const ROADMAP_NODE_PARENT_BG = '#424142'
export const ROADMAP_NODE_CHILD_BG = '#929191ff'
export const ROADMAP_NODE_DEFAULT_BG = '#ffffff'

export const ROADMAP_NODE_PARENT_TEXT_COLOR = '#ffffff'
export const ROADMAP_NODE_CHILD_TEXT_COLOR = '#ffffff'
export const ROADMAP_NODE_DEFAULT_TEXT_COLOR = '#212529'

export const ROADMAP_NODE_PARENT_MIN_WIDTH = 260
export const ROADMAP_NODE_PARENT_MAX_WIDTH = 360
export const ROADMAP_NODE_CHILD_MIN_WIDTH = 220
export const ROADMAP_NODE_CHILD_MAX_WIDTH = 320
export const ROADMAP_NODE_MIN_HEIGHT = 40

export function getNodeColors(kind: RoadmapFlowNodeKind) {
  switch (kind) {
    case 'parent':
      return {
        backgroundColor: ROADMAP_NODE_PARENT_BG,
        textColor: ROADMAP_NODE_PARENT_TEXT_COLOR,
      }
    case 'child':
    default:
      return {
        backgroundColor: ROADMAP_NODE_CHILD_BG,
        textColor: ROADMAP_NODE_CHILD_TEXT_COLOR,
      }
  }
}

export function getNodeSize(kind: RoadmapFlowNodeKind) {
  switch (kind) {
    case 'parent':
      return {
        minWidth: ROADMAP_NODE_PARENT_MIN_WIDTH,
        maxWidth: ROADMAP_NODE_PARENT_MAX_WIDTH,
        minHeight: ROADMAP_NODE_MIN_HEIGHT,
      }
    case 'child':
    default:
      return {
        minWidth: ROADMAP_NODE_CHILD_MIN_WIDTH,
        maxWidth: ROADMAP_NODE_CHILD_MAX_WIDTH,
        minHeight: ROADMAP_NODE_MIN_HEIGHT,
      }
  }
}


// Roadmap View Styles Constants

export type RoadmapFlowNodeKind = 'parent' | 'child'
export type RoadmapFlowEdgeKind = 'same-level' | 'parent-child'

// Node and Edge Types
export const ROADMAP_NODE_TYPE_VIEW = 'viewNode'
export const ROADMAP_EDGE_TYPE_SMOOTHSTEP = 'smoothstep'

// Node Kind Values
export const ROADMAP_NODE_KIND_PARENT: RoadmapFlowNodeKind = 'parent'
export const ROADMAP_NODE_KIND_CHILD: RoadmapFlowNodeKind = 'child'

// Edge Kind Values
export const ROADMAP_EDGE_KIND_SAME_LEVEL: RoadmapFlowEdgeKind = 'same-level'
export const ROADMAP_EDGE_KIND_PARENT_CHILD: RoadmapFlowEdgeKind = 'parent-child'

// Canvas height
export const ROADMAP_CANVAS_HEIGHT = 'calc(100vh - 120px)'

// Edge styles
export const ROADMAP_EDGE_COLOR = '#0d8b9cff'
export const ROADMAP_EDGE_DASHARRAY_PARENT_CHILD = '4 2'

// Node typography & colors
export const ROADMAP_NODE_FONT_FAMILY =
  "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"

// Background colors
export const ROADMAP_NODE_PARENT_BG = '#424142' // Darker
export const ROADMAP_NODE_CHILD_BG = '#929191ff' // Lighter
export const ROADMAP_NODE_DEFAULT_BG = '#ffffff'

// Text colors
export const ROADMAP_NODE_PARENT_TEXT_COLOR = '#ffffff'
export const ROADMAP_NODE_CHILD_TEXT_COLOR = '#ffffff'
export const ROADMAP_NODE_DEFAULT_TEXT_COLOR = '#212529'

// Node sizes
export const ROADMAP_NODE_PARENT_MIN_WIDTH = 260
export const ROADMAP_NODE_PARENT_MAX_WIDTH = 360
export const ROADMAP_NODE_CHILD_MIN_WIDTH = 220
export const ROADMAP_NODE_CHILD_MAX_WIDTH = 320
export const ROADMAP_NODE_MIN_HEIGHT = 40

// Helper: get node colors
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

// Helper: get node size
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


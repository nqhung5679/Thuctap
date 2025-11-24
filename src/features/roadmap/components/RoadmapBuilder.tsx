// 1. React imports
import { useMemo } from 'react'

// 2. Third-party libraries
import { Card, Spin, Alert } from 'antd'

// 3. Internal imports
import type { RoadmapJson, RoadmapNode, RoadmapEdge } from '../types'

// 4. Styles
import './RoadmapBuilder.css'

interface RoadmapBuilderProps {
  roadmapJson: RoadmapJson | null
  loading?: boolean
  error?: string | null
}

/**
 * RoadmapBuilder Component
 * PoC component to render roadmap from JSON with X, Y coordinates
 */
function RoadmapBuilder({ roadmapJson, loading = false, error = null }: RoadmapBuilderProps): React.ReactElement {
  // Calculate SVG viewBox based on nodes positions
  const viewBox = useMemo(() => {
    if (!roadmapJson || !roadmapJson.nodes || roadmapJson.nodes.length === 0) {
      return '0 0 800 600'
    }

    const nodes = roadmapJson.nodes
    const padding = 100
    const minX = Math.min(...nodes.map((node) => node.x)) - padding
    const minY = Math.min(...nodes.map((node) => node.y)) - padding
    const maxX = Math.max(...nodes.map((node) => node.x)) + padding
    const maxY = Math.max(...nodes.map((node) => node.y)) + padding

    return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`
  }, [roadmapJson])

  // Get node by ID
  const getNodeById = (nodeId: string): RoadmapNode | undefined => {
    return roadmapJson?.nodes.find((node) => node.id === nodeId)
  }

  if (loading) {
    return (
      <div className="roadmap-builder-container">
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <Spin size="large" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="roadmap-builder-container">
        <Alert message="Error loading roadmap" description={error} type="error" showIcon />
      </div>
    )
  }

  if (!roadmapJson || !roadmapJson.nodes || roadmapJson.nodes.length === 0) {
    return (
      <div className="roadmap-builder-container">
        <Alert message="No roadmap data" description="Roadmap JSON is empty or invalid" type="info" showIcon />
      </div>
    )
  }

  return (
    <div className="roadmap-builder-container">
      <Card className="roadmap-builder-card" title={roadmapJson.name}>
        <div className="roadmap-builder-svg-container">
          <svg className="roadmap-builder-svg" viewBox={viewBox} preserveAspectRatio="xMidYMid meet">
            {/* Render edges first (so they appear behind nodes) */}
            <g className="roadmap-edges">
              {roadmapJson.edges.map((edge, index) => {
                const fromNode = getNodeById(edge.from)
                const toNode = getNodeById(edge.to)

                if (!fromNode || !toNode) {
                  return null
                }

                // Calculate edge path (simple straight line for now)
                const x1 = fromNode.x
                const y1 = fromNode.y
                const x2 = toNode.x
                const y2 = toNode.y

                return (
                  <line
                    key={`edge-${index}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className="roadmap-edge"
                    stroke="#d9d9d9"
                    strokeWidth="2"
                    markerEnd="url(#arrowhead)"
                  />
                )
              })}
            </g>

            {/* Arrow marker definition */}
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="10"
                refX="9"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 10 3, 0 6" fill="#d9d9d9" />
              </marker>
            </defs>

            {/* Render nodes */}
            <g className="roadmap-nodes">
              {roadmapJson.nodes.map((node) => (
                <g key={node.id} className="roadmap-node-group" transform={`translate(${node.x}, ${node.y})`}>
                  {/* Node rectangle */}
                  <rect
                    className="roadmap-node"
                    x="-80"
                    y="-30"
                    width="160"
                    height="60"
                    rx="8"
                    fill="#ffffff"
                    stroke="#1890ff"
                    strokeWidth="2"
                  />
                  
                  {/* Node title */}
                  <text
                    className="roadmap-node-title"
                    x="0"
                    y="-5"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#262626"
                    fontSize="14"
                    fontWeight="600"
                  >
                    {node.title}
                  </text>

                  {/* Node description (if exists) */}
                  {node.description && (
                    <text
                      className="roadmap-node-description"
                      x="0"
                      y="15"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#8c8c8c"
                      fontSize="11"
                    >
                      {node.description}
                    </text>
                  )}

                  {/* Node level badge */}
                  <circle
                    className="roadmap-node-level"
                    cx="-70"
                    cy="-20"
                    r="8"
                    fill="#1890ff"
                  />
                  <text
                    x="-70"
                    y="-20"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {node.level}
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      </Card>
    </div>
  )
}

export default RoadmapBuilder


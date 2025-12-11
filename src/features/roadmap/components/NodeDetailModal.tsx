import { useState, useEffect } from 'react'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import { getNodeResources, type Resource } from '../services/mockResourceService'
import './NodeDetailModal.css'

interface NodeDetailModalProps {
  node: RoadmapFlowNodeData | null
  nodeKey?: string // Node key from React Flow node id
  onClose: () => void
}

export function NodeDetailModal({
  node,
  nodeKey,
  onClose,
}: NodeDetailModalProps): React.ReactElement | null {
  const [resources, setResources] = useState<Resource[]>([])
  const [loadingResources, setLoadingResources] = useState<boolean>(false)

  useEffect(() => {
    if (node && nodeKey) {
      setLoadingResources(true)
      getNodeResources(nodeKey, node.name || node.label)
        .then((data) => {
          setResources(data)
        })
        .catch((error) => {
          console.error('Error loading resources:', error)
          setResources([])
        })
        .finally(() => {
          setLoadingResources(false)
        })
    } else {
      setResources([])
    }
  }, [node, nodeKey])

  if (!node) return null

  const iconName = node.rawDataJson?.icon as string | undefined
  const IconComponent = getIconComponent(iconName)
  const hasDescription = Boolean(node.description)
  const hasResources = resources.length > 0

  // Get type label and color for resource badge
  const getResourceTypeInfo = (type: Resource['type']) => {
    const typeMap: Record<Resource['type'], { label: string; color: string }> = {
      article: { label: 'Article', color: '#fbbf24' }, // Yellow
      video: { label: 'Video', color: '#a78bfa' }, // Purple
      course: { label: 'Course', color: '#60a5fa' }, // Blue
      demo: { label: 'Demo', color: '#34d399' }, // Green
      roadmap: { label: 'Roadmap', color: '#f87171' }, // Red
    }
    return typeMap[type] || { label: type, color: '#9ca3af' }
  }

  // Resources displayed in single column

  return (
    <div className="node-detail-modal-overlay" onClick={onClose}>
      <div
        className="node-detail-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="node-detail-modal-header">
          <div className="node-detail-modal-title-section">
            {IconComponent && (
              <div className="node-detail-modal-icon">
                <IconComponent />
              </div>
            )}
            <h2 className="node-detail-modal-title">{node.name || node.label}</h2>
          </div>
          <button className="node-detail-modal-close" onClick={onClose}>
            {ROADMAP_MESSAGES.CLOSE_BUTTON}
          </button>
        </div>

        <div className="node-detail-modal-content">
          {hasDescription && (
            <div className="node-detail-modal-description">
              {node.description}
            </div>
          )}

          <div className="node-detail-modal-actions">
            <button className="node-detail-modal-assessment-btn">
              Take assessment
            </button>
          </div>

          {hasResources && (
            <div className="node-detail-modal-section">
              <h3 className="node-detail-modal-section-title">Resources:</h3>
              {loadingResources ? (
                <div>Loading resources...</div>
              ) : (
                <div className="node-detail-modal-resources">
                  <ul>
                    {resources.map((resource) => {
                      const typeInfo = getResourceTypeInfo(resource.type)
                      return (
                        <li key={resource.id} className="node-detail-modal-resource-item">
                          <span
                            className="node-detail-modal-resource-type"
                            style={{ backgroundColor: typeInfo.color }}
                          >
                            {typeInfo.label}
                          </span>
                          <a
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="node-detail-modal-resource-link"
                          >
                            {resource.title}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="node-detail-modal-section">
            <h3 className="node-detail-modal-section-title">Community</h3>
            <div className="node-detail-modal-community">
              <div className="node-detail-modal-comment">
                <div className="node-detail-modal-comment-avatar">U</div>
                <div className="node-detail-modal-comment-content">
                  <div className="node-detail-modal-comment-text">
                    Comment comment comment comment comment comment comment comment comment comment
                  </div>
                  <div className="node-detail-modal-comment-reply">
                    <div className="node-detail-modal-comment-avatar">U</div>
                    <div className="node-detail-modal-comment-content">
                      <div className="node-detail-modal-comment-text">
                        Reply reply reply reply reply reply reply reply reply reply reply reply reply reply reply reply reply reply reply reply reply
                      </div>
                      <input
                        type="text"
                        className="node-detail-modal-comment-input"
                        placeholder="Reply..."
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="node-detail-modal-comment">
                <div className="node-detail-modal-comment-avatar">U</div>
                <div className="node-detail-modal-comment-content">
                  <input
                    type="text"
                    className="node-detail-modal-comment-input"
                    placeholder="Comment..."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


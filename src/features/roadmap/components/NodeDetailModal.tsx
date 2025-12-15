import { useState, useEffect, useMemo } from 'react'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import {
  mapResourceResponseToResource,
  type Resource,
} from '../services/resourceService'
import {
  getNodeComments,
  formatRelativeTime,
  getCommentAvatarColor,
  type Comment,
} from '../services/mockCommentService'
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
  const [comments, setComments] = useState<Comment[]>([])
  const [loadingComments, setLoadingComments] = useState<boolean>(false)

  // Get resources from node data (from API)
  const resources = useMemo<Resource[]>(() => {
    if (!node?.resources || node.resources.length === 0) {
      return []
    }
    return node.resources.map(mapResourceResponseToResource)
  }, [node?.resources])

  useEffect(() => {
    if (node && nodeKey) {
      // Load comments (still using mock for now)
      setLoadingComments(true)
      getNodeComments(nodeKey, node.name || node.label)
        .then((data) => {
          setComments(data)
        })
        .catch((error) => {
          console.error('Error loading comments:', error)
          setComments([])
        })
        .finally(() => {
          setLoadingComments(false)
        })
    } else {
      setComments([])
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
            </div>
          )}

          <div className="node-detail-modal-section">
            <h3 className="node-detail-modal-section-title">Community</h3>
            <div className="node-detail-modal-community">
              {loadingComments ? (
                <div className="node-detail-modal-loading">Đang tải bình luận...</div>
              ) : comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="node-detail-modal-comment">
                    <div
                      className="node-detail-modal-comment-avatar"
                      style={{ backgroundColor: getCommentAvatarColor(comment.userId) }}
                    >
                      {comment.avatar}
                    </div>
                    <div className="node-detail-modal-comment-content">
                      <div className="node-detail-modal-comment-header">
                        <span className="node-detail-modal-comment-author">{comment.userName}</span>
                        <span className="node-detail-modal-comment-time">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>
                      <div className="node-detail-modal-comment-text">{comment.content}</div>
                      {comment.replies.length > 0 && (
                        <div className="node-detail-modal-comment-replies">
                          {comment.replies.map((reply) => (
                            <div key={reply.id} className="node-detail-modal-comment-reply">
                              <div
                                className="node-detail-modal-comment-avatar"
                                style={{ backgroundColor: getCommentAvatarColor(reply.userId) }}
                              >
                                {reply.avatar}
                              </div>
                              <div className="node-detail-modal-comment-content">
                                <div className="node-detail-modal-comment-header">
                                  <span className="node-detail-modal-comment-author">
                                    {reply.userName}
                                  </span>
                                  <span className="node-detail-modal-comment-time">
                                    {formatRelativeTime(reply.createdAt)}
                                  </span>
                                </div>
                                <div className="node-detail-modal-comment-text">{reply.content}</div>
                                <input
                                  type="text"
                                  className="node-detail-modal-comment-input"
                                  placeholder="Reply..."
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      <input
                        type="text"
                        className="node-detail-modal-comment-input"
                        placeholder="Reply..."
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="node-detail-modal-empty-comments">
                  Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                </div>
              )}
              <div className="node-detail-modal-comment">
                <div className="node-detail-modal-comment-avatar" style={{ backgroundColor: '#9ca3af' }}>
                  +
                </div>
                <div className="node-detail-modal-comment-content">
                  <input
                    type="text"
                    className="node-detail-modal-comment-input"
                    placeholder="Viết bình luận..."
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


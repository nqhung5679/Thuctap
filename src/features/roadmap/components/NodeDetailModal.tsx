import { useState, useEffect, useMemo } from 'react'
import { Modal } from 'antd'
import { MoreOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import { ROUTES } from '@/shared/constants'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import {
  mapResourceResponseToResource,
  type Resource,
} from '../services/resourceService'
import {
  getNodeComments,
  createNodeComment,
  createCommentReply,
  updateComment,
  deleteComment,
  isCurrentUserComment,
  formatRelativeTime,
  getCommentAvatarColor,
  type Comment,
  type CommentReply,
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
  const [allComments, setAllComments] = useState<Comment[]>([]) // Store all comments
  const [loadingComments, setLoadingComments] = useState<boolean>(false)
  const [newCommentText, setNewCommentText] = useState<string>('')
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({})
  const [submittingComment, setSubmittingComment] = useState<boolean>(false)
  const [submittingReplies, setSubmittingReplies] = useState<Record<string, boolean>>({})
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({})
  const [showReplyInput, setShowReplyInput] = useState<Record<string, boolean>>({})
  const [visibleCommentCount, setVisibleCommentCount] = useState<number>(5)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentText, setEditingCommentText] = useState<string>('')
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false)
  const [commentToDelete, setCommentToDelete] = useState<Comment | null>(null)
  const [showCommentMenu, setShowCommentMenu] = useState<Record<string, boolean>>({})
  
  const navigate = useNavigate()

  // Get resources from node data (from API)
  const resources = useMemo<Resource[]>(() => {
    if (!node?.resources || node.resources.length === 0) {
      return []
    }
    return node.resources.map(mapResourceResponseToResource)
  }, [node?.resources])

  // Handle submit new comment
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCommentText.trim() || submittingComment || !nodeKey) return

    setSubmittingComment(true)
    try {
      const newComment = await createNodeComment(nodeKey, newCommentText)
      setAllComments((prev) => [newComment, ...prev])
      // Update visible comments - add new comment to top, keep 5 visible
      setComments((prev) => {
        const updated = [newComment, ...prev]
        return updated.slice(0, visibleCommentCount)
      })
      setNewCommentText('')
    } catch (error) {
      console.error('Error creating comment:', error)
    } finally {
      setSubmittingComment(false)
    }
  }

  // Handle submit reply to a comment
  const handleSubmitReply = async (commentId: string, e: React.FormEvent) => {
    e.preventDefault()
    const replyText = replyTexts[commentId]
    if (!replyText?.trim() || submittingReplies[commentId]) return

    setSubmittingReplies((prev) => ({ ...prev, [commentId]: true }))
    try {
      const newReply = await createCommentReply(commentId, replyText)
      const updatedComments = allComments.map((comment) =>
        comment.id === commentId
          ? { ...comment, replies: [...comment.replies, newReply] }
          : comment
      )
      setAllComments(updatedComments)
      setComments(updatedComments.slice(0, visibleCommentCount))
      setReplyTexts((prev) => {
        const updated = { ...prev }
        delete updated[commentId]
        return updated
      })
      // Hide reply input after submitting
      setShowReplyInput((prev) => ({ ...prev, [commentId]: false }))
    } catch (error) {
      console.error('Error creating reply:', error)
    } finally {
      setSubmittingReplies((prev) => ({ ...prev, [commentId]: false }))
    }
  }

  const toggleReplyInput = (commentId: string) => {
    setShowReplyInput((prev) => ({ ...prev, [commentId]: !prev[commentId] }))
    // Clear reply text when closing
    if (showReplyInput[commentId]) {
      setReplyTexts((prev) => ({ ...prev, [commentId]: '' }))
    }
  }

  // Handle load more comments
  const handleLoadMoreComments = () => {
    const nextCount = visibleCommentCount + 5
    setVisibleCommentCount(nextCount)
    setComments(allComments.slice(0, nextCount))
  }

  // Toggle expand/collapse replies
  const toggleReplies = (commentId: string) => {
    setExpandedReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }))
  }

  // Handle input change for new comment
  const handleNewCommentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewCommentText(e.target.value)
  }

  // Handle input change for reply
  const handleReplyChange = (commentId: string, value: string) => {
    setReplyTexts((prev) => ({ ...prev, [commentId]: value }))
  }

  // Handle key press (Enter to submit)
  const handleKeyPress = (
    e: React.KeyboardEvent<HTMLInputElement>,
    commentId?: string
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (commentId) {
        const form = e.currentTarget.closest('form')
        if (form) {
          form.requestSubmit()
        }
      } else {
        handleSubmitComment(e as any)
      }
    }
  }

  // Handle start editing comment
  const handleStartEdit = (comment: Comment) => {
    setEditingCommentId(comment.id)
    setEditingCommentText(comment.content)
  }

  // Handle cancel editing
  const handleCancelEdit = () => {
    setEditingCommentId(null)
    setEditingCommentText('')
  }

  // Handle save edited comment
  const handleSaveEdit = async (commentId: string) => {
    if (!editingCommentText.trim()) {
      handleCancelEdit()
      return
    }

    try {
      const updateResult = await updateComment(commentId, editingCommentText)
      const updatedComments = allComments.map((comment) =>
        comment.id === commentId
          ? { ...comment, content: updateResult.content, updatedAt: updateResult.updatedAt }
          : comment
      )
      setAllComments(updatedComments)
      setComments(updatedComments.slice(0, visibleCommentCount))
      handleCancelEdit()
    } catch (error) {
      console.error('Error updating comment:', error)
    }
  }

  // Handle show delete modal
  const handleShowDeleteModal = (comment: Comment) => {
    setCommentToDelete(comment)
    setShowDeleteModal(true)
    setShowCommentMenu((prev) => ({ ...prev, [comment.id]: false }))
  }

  // Handle delete comment (after confirmation)
  const handleDeleteComment = async () => {
    if (!commentToDelete) return

    try {
      await deleteComment(commentToDelete.id)
      const updatedComments = allComments.filter((comment) => comment.id !== commentToDelete.id)
      setAllComments(updatedComments)
      setComments(updatedComments.slice(0, visibleCommentCount))
      setShowDeleteModal(false)
      setCommentToDelete(null)
    } catch (error) {
      console.error('Error deleting comment:', error)
    }
  }

  // Toggle comment menu
  const toggleCommentMenu = (commentId: string) => {
    setShowCommentMenu((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }))
  }

  // Close comment menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowCommentMenu({})
    }
    if (Object.keys(showCommentMenu).length > 0) {
      document.addEventListener('click', handleClickOutside)
      return () => document.removeEventListener('click', handleClickOutside)
    }
  }, [showCommentMenu])

  useEffect(() => {
    if (node && nodeKey) {
      // Load comments (still using mock for now)
      setLoadingComments(true)
      getNodeComments(nodeKey, node.name || node.label)
        .then((data) => {
          setAllComments(data)
          setComments(data.slice(0, 5)) // Show only first 5 comments
          setVisibleCommentCount(5)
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
  
  // Get roadmap link from node data (from backend API)
  const linkedRoadmap = node.roadmapLink
  
  // Debug: log roadmap link data
  if (node) {
    console.log('Node roadmapLink:', linkedRoadmap)
    console.log('Node data:', node)
  }
  
  // Only show button if node has a valid roadmap link from backend
  // Check both id and name to ensure it's a valid roadmap link
  const hasValidRoadmapLink = linkedRoadmap && 
    linkedRoadmap.id !== null && 
    linkedRoadmap.id !== undefined && 
    linkedRoadmap.id > 0 && 
    linkedRoadmap.name && 
    typeof linkedRoadmap.name === 'string' &&
    linkedRoadmap.name.trim() !== ''
  
  const shouldShowViewFullButton = Boolean(hasValidRoadmapLink)
  
  // Determine which roadmap to navigate to and what name to display
  const targetRoadmapId = hasValidRoadmapLink ? linkedRoadmap.id.toString() : null
  const displayRoadmapName = hasValidRoadmapLink ? linkedRoadmap.name : 'ROADMAP'
  
  console.log('hasValidRoadmapLink:', hasValidRoadmapLink, 'shouldShowViewFullButton:', shouldShowViewFullButton)

  // Get type label and color for resource badge
  // Backend only supports: LINK, COURSE, FILE
  const getResourceTypeInfo = (type: Resource['type']) => {
    const typeMap: Record<Resource['type'], { label: string; color: string }> = {
      link: { label: 'Link', color: '#3b82f6' }, // Blue
      course: { label: 'Course', color: '#10b981' }, // Green
      file: { label: 'File', color: '#f59e0b' }, // Orange
    }
    return typeMap[type] || { label: 'Link', color: '#9ca3af' }
  }

  // Resources displayed in single column

  return (
    <div 
      className="node-detail-modal-overlay" 
      onClick={(e) => {
        // Only close if clicking directly on overlay, not when delete modal is open
        if (e.target === e.currentTarget && !showDeleteModal) {
          onClose()
        }
      }}
    >
      <div
        className="node-detail-modal"
        onClick={(e) => {
          // Don't close modal when clicking inside, but allow clicks to propagate for nested elements
          e.stopPropagation()
        }}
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

          {shouldShowViewFullButton && (
            <div className="node-detail-modal-visit-section">
              <button
                className="node-detail-modal-visit-btn"
                onClick={() => {
                  if (targetRoadmapId) {
                    navigate(ROUTES.USER.ROADMAP_VIEW.replace(':id', targetRoadmapId))
                    onClose()
                  }
                }}
              >
                Visit to {displayRoadmapName}
              </button>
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
                        {isCurrentUserComment(comment.userId) && (
                          <div className="node-detail-modal-comment-menu-container">
                            {editingCommentId === comment.id ? (
                              <div className="node-detail-modal-comment-edit-actions">
                                <button
                                  type="button"
                                  className="node-detail-modal-comment-action-btn"
                                  onClick={() => handleSaveEdit(comment.id)}
                                >
                                  Lưu
                                </button>
                                <button
                                  type="button"
                                  className="node-detail-modal-comment-action-btn"
                                  onClick={handleCancelEdit}
                                >
                                  Hủy
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="node-detail-modal-comment-menu-btn"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    toggleCommentMenu(comment.id)
                                  }}
                                >
                                  <MoreOutlined />
                                </button>
                                {showCommentMenu[comment.id] && (
                                  <div
                                    className="node-detail-modal-comment-menu"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      className="node-detail-modal-comment-menu-item"
                                      onClick={() => {
                                        handleStartEdit(comment)
                                        setShowCommentMenu((prev) => ({ ...prev, [comment.id]: false }))
                                      }}
                                    >
                                      Chỉnh sửa
                                    </button>
                                    <button
                                      type="button"
                                      className="node-detail-modal-comment-menu-item node-detail-modal-comment-menu-item-delete"
                                      onClick={() => handleShowDeleteModal(comment)}
                                    >
                                      Xóa
                                    </button>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      {editingCommentId === comment.id ? (
                        <input
                          type="text"
                          className="node-detail-modal-comment-edit-input"
                          value={editingCommentText}
                          onChange={(e) => setEditingCommentText(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault()
                              handleSaveEdit(comment.id)
                            } else if (e.key === 'Escape') {
                              handleCancelEdit()
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <div className="node-detail-modal-comment-text">{comment.content}</div>
                      )}
                      {comment.replies.length > 0 && (
                        <>
                          {!expandedReplies[comment.id] ? (
                            <button
                              type="button"
                              className="node-detail-modal-view-replies-btn"
                              onClick={() => toggleReplies(comment.id)}
                            >
                              Xem {comment.replies.length} phản hồi
                            </button>
                          ) : (
                            <>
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
                                    </div>
                                  </div>
                                ))}
                              </div>
                              <button
                                type="button"
                                className="node-detail-modal-view-replies-btn"
                                onClick={() => toggleReplies(comment.id)}
                              >
                                Ẩn phản hồi
                              </button>
                            </>
                          )}
                        </>
                      )}
                      <div className="node-detail-modal-comment-actions-row">
                        {!showReplyInput[comment.id] ? (
                          <button
                            type="button"
                            className="node-detail-modal-reply-btn"
                            onClick={() => toggleReplyInput(comment.id)}
                          >
                            Trả lời
                          </button>
                        ) : (
                          <form
                            onSubmit={(e) => handleSubmitReply(comment.id, e)}
                            style={{ marginTop: '8px', width: '100%' }}
                          >
                            <input
                              type="text"
                              className="node-detail-modal-comment-input"
                              placeholder="Viết phản hồi..."
                              value={replyTexts[comment.id] || ''}
                              onChange={(e) => handleReplyChange(comment.id, e.target.value)}
                              onKeyPress={(e) => handleKeyPress(e, comment.id)}
                              autoFocus
                              disabled={submittingReplies[comment.id]}
                            />
                            <div className="node-detail-modal-reply-actions">
                              <button
                                type="submit"
                                className="node-detail-modal-reply-submit-btn"
                                disabled={submittingReplies[comment.id] || !replyTexts[comment.id]?.trim()}
                              >
                                {submittingReplies[comment.id] ? 'Đang gửi...' : 'Gửi'}
                              </button>
                              <button
                                type="button"
                                className="node-detail-modal-reply-cancel-btn"
                                onClick={() => toggleReplyInput(comment.id)}
                              >
                                Hủy
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="node-detail-modal-empty-comments">
                  Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                </div>
              )}
              {allComments.length > visibleCommentCount && (
                <button
                  type="button"
                  className="node-detail-modal-load-more-btn"
                  onClick={handleLoadMoreComments}
                >
                  Xem thêm bình luận
                </button>
              )}
              <form onSubmit={handleSubmitComment}>
                <div className="node-detail-modal-comment">
                  <div className="node-detail-modal-comment-avatar" style={{ backgroundColor: '#9ca3af' }}>
                    +
                  </div>
                  <div className="node-detail-modal-comment-content">
                    <input
                      type="text"
                      className="node-detail-modal-comment-input"
                      placeholder="Viết bình luận..."
                      value={newCommentText}
                      onChange={handleNewCommentChange}
                      onKeyPress={handleKeyPress}
                      disabled={submittingComment}
                    />
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          open={showDeleteModal}
          onCancel={(e) => {
            e?.stopPropagation()
            setShowDeleteModal(false)
            setCommentToDelete(null)
          }}
          onOk={(e) => {
            e?.stopPropagation()
            handleDeleteComment()
          }}
          okText="Xóa"
          cancelText="Không"
          okButtonProps={{ danger: true }}
          title="Xóa bình luận?"
          centered
          className="node-detail-modal-delete-confirmation"
          maskClosable={false}
          closable={true}
          getContainer={() => document.body}
          mask={true}
          zIndex={1001}
        >
          <p>Bạn có chắc chắn muốn xóa bình luận này không?</p>
        </Modal>
      )}
    </div>
  )
}


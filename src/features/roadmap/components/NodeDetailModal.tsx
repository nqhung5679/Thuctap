import { useState, useEffect, useMemo, useRef } from 'react'
import { Modal, Select } from 'antd'
import { MoreOutlined, SmileOutlined } from '@ant-design/icons'
import EmojiPicker, { type EmojiClickData } from 'emoji-picker-react'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import { ROUTES } from '@/shared/constants'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import {
  mapResourceResponseToResource,
  type Resource,
} from '../services/resourceService'
// Comment API removed - only UI remains
// import {
//   getComments,
//   createComment,
//   updateComment,
//   deleteComment,
//   isCurrentUserComment,
//   formatRelativeTime,
//   getCommentAvatarColor,
//   type Comment,
// } from '../services/commentService'

// Simple types for UI only
interface Comment {
  id: string
  content: string
  userName: string
  userId: string | number
  avatar: string
  avatarUrl?: string
  createdAt: string
  updatedAt?: string
  replies: Comment[]
  replyToUserName?: string
}

// Simple utility functions for UI
const formatRelativeTime = (date: string): string => {
  const now = new Date()
  const commentDate = new Date(date)
  const diffMs = now.getTime() - commentDate.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Vừa xong'
  if (diffMins < 60) return `${diffMins} phút trước`
  if (diffHours < 24) return `${diffHours} giờ trước`
  if (diffDays < 7) return `${diffDays} ngày trước`
  return commentDate.toLocaleDateString('vi-VN')
}

const getCommentAvatarColor = (userId: string | number): string => {
  const colors: string[] = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
    '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
  ]
  const index = typeof userId === 'string' 
    ? userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    : Number(userId)
  const colorIndex = Math.abs(index) % colors.length
  const selectedColor = colors[colorIndex]
  if (selectedColor) {
    return selectedColor
  }
  return colors[0] ?? '#9ca3af'
}

const isCurrentUserComment = (_comment: Comment): boolean => {
  // Always return false since we don't have user context
  return false
}
import './NodeDetailModal.css'

interface NodeDetailModalProps {
  node: RoadmapFlowNodeData | null
  nodeKey?: string // Node key from React Flow node id
  roadmapId?: number
  onClose: () => void
}

export function NodeDetailModal({
  node,
  nodeKey,
  roadmapId: _roadmapId,
  onClose,
}: NodeDetailModalProps): React.ReactElement | null {
  const [comments, setComments] = useState<Comment[]>([])
  const [allComments, setAllComments] = useState<Comment[]>([]) // Store all comments
  const [loadingComments, setLoadingComments] = useState<boolean>(false)
  const [newCommentText, setNewCommentText] = useState<string>('')
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({})
  // const [submittingComment] = useState<boolean>(false) // API removed
  const [submittingReplies] = useState<Record<string, boolean>>({})
  // Luôn mở replies; giữ setter để thiết lập true, không cần đọc state
  // const [_expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({}) // API removed
  const [showReplyInput, setShowReplyInput] = useState<Record<string, boolean>>({})
  const [showReplyToReplyInput, setShowReplyToReplyInput] = useState<Record<string, boolean>>({})
  const [replyToReplyTexts, setReplyToReplyTexts] = useState<Record<string, string>>({})
  const [submittingReplyToReplies] = useState<Record<string, boolean>>({})
  const [showEmojiPicker, setShowEmojiPicker] = useState<Record<string, boolean>>({})
  const emojiPickerRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [visibleCommentCount, setVisibleCommentCount] = useState<number>(10)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentText, setEditingCommentText] = useState<string>('')
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false)
  const [_commentToDelete, setCommentToDelete] = useState<Comment | null>(null)
  const [showCommentMenu, setShowCommentMenu] = useState<Record<string, boolean>>({})
  const [commentSortType, setCommentSortType] = useState<'new' | 'relevant'>('new')

  // Get resources from node data (from API)
  const resources = useMemo<Resource[]>(() => {
    if (!node?.resources || node.resources.length === 0) {
      return []
    }
    return node.resources.map(mapResourceResponseToResource)
  }, [node?.resources])

  // Handle submit new comment - disabled (API removed)
  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    // API removed - do nothing
  }

  // Handle submit reply to a comment - disabled (API removed)
  const handleSubmitReply = (_commentId: string, e: React.FormEvent) => {
    e.preventDefault()
    // API removed - do nothing
  }

  const toggleReplyInput = (commentId: string) => {
    setShowReplyInput((prev) => ({ ...prev, [commentId]: !prev[commentId] }))
    // Clear reply text when closing
    if (showReplyInput[commentId]) {
      setReplyTexts((prev) => ({ ...prev, [commentId]: '' }))
    }
  }

  // Handle submit reply to a reply - disabled (API removed)
  const handleSubmitReplyToReply = (_commentId: string, _replyId: string, e: React.FormEvent) => {
    e.preventDefault()
    // API removed - do nothing
  }

  const toggleReplyToReplyInput = (replyId: string) => {
    setShowReplyToReplyInput((prev) => ({ ...prev, [replyId]: !prev[replyId] }))
    // Clear reply text when closing
    if (showReplyToReplyInput[replyId]) {
      setReplyToReplyTexts((prev) => ({ ...prev, [replyId]: '' }))
    }
  }

  const handleReplyToReplyChange = (replyId: string, value: string) => {
    setReplyToReplyTexts((prev) => ({ ...prev, [replyId]: value }))
  }

  // Handle emoji picker
  const toggleEmojiPicker = (inputId: string) => {
    setShowEmojiPicker((prev) => ({ ...prev, [inputId]: !prev[inputId] }))
  }

  const handleEmojiClick = (emojiData: EmojiClickData, inputId: string, inputType: 'new' | 'reply' | 'replyToReply', commentId?: string, replyId?: string) => {
    const emoji = emojiData.emoji
    if (inputType === 'new') {
      setNewCommentText((prev) => prev + emoji)
    } else if (inputType === 'reply' && commentId) {
      setReplyTexts((prev) => ({ ...prev, [commentId]: (prev[commentId] || '') + emoji }))
    } else if (inputType === 'replyToReply' && replyId) {
      setReplyToReplyTexts((prev) => ({ ...prev, [replyId]: (prev[replyId] || '') + emoji }))
    }
    // Close emoji picker after selecting
    setShowEmojiPicker((prev) => ({ ...prev, [inputId]: false }))
  }

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      Object.keys(showEmojiPicker).forEach((inputId) => {
        if (showEmojiPicker[inputId] && emojiPickerRefs.current[inputId]) {
          const ref = emojiPickerRefs.current[inputId]
          if (ref && !ref.contains(event.target as Node)) {
            setShowEmojiPicker((prev) => ({ ...prev, [inputId]: false }))
          }
        }
      })
    }
    if (Object.values(showEmojiPicker).some(Boolean)) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showEmojiPicker])

  // Handle load more comments
  const handleLoadMoreComments = () => {
    const nextCount = visibleCommentCount + 10
    setVisibleCommentCount(nextCount)
  }

  // Handle sort type change
  const handleSortTypeChange = (value: 'new' | 'relevant') => {
    setCommentSortType(value)
    setVisibleCommentCount(10) // Reset to first 10 when changing sort
  }

  // API removed - nodeTargetId no longer needed

  // Luôn mở replies: đặt expanded true cho mọi comment khi load/append
  // const setRepliesExpanded = (commentIds: string[]) => {
  //   setExpandedReplies((prev: Record<string, boolean>) => {
  //     const next = { ...prev }
  //     commentIds.forEach((id) => {
  //       next[id] = true
  //     })
  //     return next
  //   })
  // }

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

  // Handle save edited comment - disabled (API removed)
  const handleSaveEdit = (_commentId: string) => {
    // API removed - do nothing
    handleCancelEdit()
  }

  // Handle show delete modal
  const handleShowDeleteModal = (comment: Comment) => {
    setCommentToDelete(comment)
    setShowDeleteModal(true)
    setShowCommentMenu((prev) => ({ ...prev, [comment.id]: false }))
  }

  // Handle delete comment - disabled (API removed)
  const handleDeleteComment = () => {
    // API removed - do nothing
    setShowDeleteModal(false)
    setCommentToDelete(null)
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

  // API removed - no longer load comments
  // Keep empty state for UI
  useEffect(() => {
    setAllComments([])
    setComments([])
    setLoadingComments(false)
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
          <div className="node-detail-modal-header-actions">
            {shouldShowViewFullButton && (
              <button
                className="node-detail-modal-visit-tag"
                onClick={() => {
                  if (targetRoadmapId) {
                    const url = ROUTES.USER.ROADMAP_VIEW.replace(':id', targetRoadmapId)
                    window.open(url, '_blank')
                  }
                }}
                title={`Visit to ${displayRoadmapName}`}
              >
                {displayRoadmapName}
              </button>
            )}
            <button className="node-detail-modal-close" onClick={onClose}>
              {ROADMAP_MESSAGES.CLOSE_BUTTON}
            </button>
          </div>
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
            <div className="node-detail-modal-section-header">
              <h3 className="node-detail-modal-section-title">Community</h3>
              <Select
                value={commentSortType}
                onChange={handleSortTypeChange}
                options={[
                  { label: 'New', value: 'new' },
                  { label: 'Relevant', value: 'relevant' },
                ]}
                className="node-detail-modal-sort-select"
                size="small"
              />
            </div>
            <div className="node-detail-modal-community">
              {loadingComments ? (
                <div className="node-detail-modal-loading">Đang tải bình luận...</div>
              ) : comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment.id} className="node-detail-modal-comment">
                    <div
                      className="node-detail-modal-comment-avatar"
                      style={{
                        backgroundColor: comment.avatarUrl
                          ? 'transparent'
                          : getCommentAvatarColor(comment.userId),
                        backgroundImage: comment.avatarUrl ? `url(${comment.avatarUrl})` : undefined,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        color: comment.avatarUrl ? 'transparent' : undefined,
                      }}
                    >
                      {!comment.avatarUrl ? comment.avatar : ''}
                    </div>
                    <div className="node-detail-modal-comment-content">
                      <div className="node-detail-modal-comment-header">
                        <span className="node-detail-modal-comment-author">{comment.userName}</span>
                        <span className="node-detail-modal-comment-time">
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                        {isCurrentUserComment(comment) && (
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
                        <div className="node-detail-modal-comment-replies">
                          {comment.replies.map((reply) => (
                            <div key={reply.id} className="node-detail-modal-comment-reply">
                              <div
                                className="node-detail-modal-comment-avatar"
                                style={{
                                  backgroundColor: reply.avatarUrl
                                    ? 'transparent'
                                    : getCommentAvatarColor(reply.userId),
                                  backgroundImage: reply.avatarUrl ? `url(${reply.avatarUrl})` : undefined,
                                  backgroundSize: 'cover',
                                  backgroundPosition: 'center',
                                  color: reply.avatarUrl ? 'transparent' : undefined,
                                }}
                              >
                                {!reply.avatarUrl ? reply.avatar : ''}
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
                                <div className="node-detail-modal-comment-text">
                                  {reply.replyToUserName ? (
                                    <>
                                      <span className="node-detail-modal-reply-mention">@{reply.replyToUserName}</span> {reply.content}
                                    </>
                                  ) : (
                                    <>
                                      <span className="node-detail-modal-reply-mention">@{comment.userName}</span> {reply.content}
                                    </>
                                  )}
                                </div>
                                <div className="node-detail-modal-comment-actions-row">
                                  {!showReplyToReplyInput[reply.id] ? (
                                    <button
                                      type="button"
                                      className="node-detail-modal-reply-btn"
                                      onClick={() => toggleReplyToReplyInput(reply.id)}
                                    >
                                      Trả lời
                                    </button>
                                  ) : (
                                    <form
                                      onSubmit={(e) => handleSubmitReplyToReply(comment.id, reply.id, e)}
                                      style={{ marginTop: '8px', width: '100%' }}
                                    >
                                      <div className="node-detail-modal-comment-input-wrapper">
                                        <input
                                          type="text"
                                          className="node-detail-modal-comment-input"
                                          placeholder={`Trả lời @${reply.userName}... (API đã bị vô hiệu hóa)`}
                                          value={replyToReplyTexts[reply.id] || ''}
                                          onChange={(e) => handleReplyToReplyChange(reply.id, e.target.value)}
                                          onKeyPress={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                              e.preventDefault()
                                              handleSubmitReplyToReply(comment.id, reply.id, e as any)
                                            } else if (e.key === 'Escape') {
                                              toggleReplyToReplyInput(reply.id)
                                            }
                                          }}
                                          autoFocus
                                          disabled={true}
                                        />
                                        <button
                                          type="button"
                                          className="node-detail-modal-emoji-btn"
                                          onClick={() => toggleEmojiPicker(`replyToReply-${reply.id}`)}
                                          disabled={submittingReplyToReplies[reply.id]}
                                        >
                                          <SmileOutlined />
                                        </button>
                                        {showEmojiPicker[`replyToReply-${reply.id}`] && (
                                          <div
                                            ref={(el) => {
                                              emojiPickerRefs.current[`replyToReply-${reply.id}`] = el
                                            }}
                                            className="node-detail-modal-emoji-picker"
                                          >
                                            <EmojiPicker
                                              onEmojiClick={(emojiData) =>
                                                handleEmojiClick(emojiData, `replyToReply-${reply.id}`, 'replyToReply', comment.id, reply.id)
                                              }
                                              width={350}
                                              height={400}
                                            />
                                          </div>
                                        )}
                                      </div>
                                      <div className="node-detail-modal-reply-actions">
                                        <button
                                          type="submit"
                                          className="node-detail-modal-reply-submit-btn"
                                          disabled={submittingReplyToReplies[reply.id] || !replyToReplyTexts[reply.id]?.trim()}
                                        >
                                          {submittingReplyToReplies[reply.id] ? 'Đang gửi...' : 'Gửi'}
                                        </button>
                                        <button
                                          type="button"
                                          className="node-detail-modal-reply-cancel-btn"
                                          onClick={() => toggleReplyToReplyInput(reply.id)}
                                        >
                                          Hủy
                                        </button>
                                      </div>
                                    </form>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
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
                            <div className="node-detail-modal-comment-input-wrapper">
                              <input
                                type="text"
                                className="node-detail-modal-comment-input"
                                placeholder="Viết phản hồi... (API đã bị vô hiệu hóa)"
                                value={replyTexts[comment.id] || ''}
                                onChange={(e) => handleReplyChange(comment.id, e.target.value)}
                                onKeyPress={(e) => handleKeyPress(e, comment.id)}
                                autoFocus
                                disabled={true}
                              />
                              <button
                                type="button"
                                className="node-detail-modal-emoji-btn"
                                onClick={() => toggleEmojiPicker(`reply-${comment.id}`)}
                                disabled={submittingReplies[comment.id]}
                              >
                                <SmileOutlined />
                              </button>
                      {showEmojiPicker[`reply-${comment.id}`] && (
                        <div
                          ref={(el) => {
                            emojiPickerRefs.current[`reply-${comment.id}`] = el
                          }}
                          className="node-detail-modal-emoji-picker"
                        >
                                  <EmojiPicker
                                    onEmojiClick={(emojiData) =>
                                      handleEmojiClick(emojiData, `reply-${comment.id}`, 'reply', comment.id)
                                    }
                                    width={350}
                                    height={400}
                                  />
                                </div>
                              )}
                            </div>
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
              <form onSubmit={handleSubmitComment} style={{ opacity: 0.6 }}>
                <div className="node-detail-modal-comment">
                  <div className="node-detail-modal-comment-avatar" style={{ backgroundColor: '#9ca3af' }}>
                    +
                  </div>
                  <div className="node-detail-modal-comment-content">
                    <div className="node-detail-modal-comment-input-wrapper">
                      <input
                        type="text"
                        className="node-detail-modal-comment-input"
                        placeholder="Viết bình luận... (API đã bị vô hiệu hóa)"
                        value={newCommentText}
                        onChange={handleNewCommentChange}
                        onKeyPress={handleKeyPress}
                        disabled={true}
                      />
                      <button
                        type="button"
                        className="node-detail-modal-emoji-btn"
                        onClick={() => toggleEmojiPicker('new-comment')}
                        disabled={true}
                      >
                        <SmileOutlined />
                      </button>
                      {showEmojiPicker['new-comment'] && (
                        <div
                          ref={(el) => {
                            emojiPickerRefs.current['new-comment'] = el
                          }}
                          className="node-detail-modal-emoji-picker"
                        >
                          <EmojiPicker
                            onEmojiClick={(emojiData) =>
                              handleEmojiClick(emojiData, 'new-comment', 'new')
                            }
                            width={350}
                            height={400}
                          />
                        </div>
                      )}
                    </div>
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


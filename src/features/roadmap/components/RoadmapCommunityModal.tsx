import { useState, useEffect } from 'react'
import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
  isCurrentUserComment,
  formatRelativeTime,
  getCommentAvatarColor,
  type Comment,
} from '../services/commentService'
import { ROADMAP_MESSAGES } from '../constants/messages'
import './NodeDetailModal.css'

interface RoadmapCommunityModalProps {
  roadmapId: number
  roadmapName: string
  onClose: () => void
}

export function RoadmapCommunityModal({
  roadmapId,
  roadmapName,
  onClose,
}: RoadmapCommunityModalProps): React.ReactElement {
  const [comments, setComments] = useState<Comment[]>([])
  const [allComments, setAllComments] = useState<Comment[]>([]) // Store all comments
  const [loadingComments, setLoadingComments] = useState<boolean>(false)
  const [newCommentText, setNewCommentText] = useState<string>('')
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({})
  const [submittingComment, setSubmittingComment] = useState<boolean>(false)
  const [submittingReplies, setSubmittingReplies] = useState<Record<string, boolean>>({})
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({})
  const [visibleCommentCount, setVisibleCommentCount] = useState<number>(5)
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentText, setEditingCommentText] = useState<string>('')
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false)
  const [commentToDelete, setCommentToDelete] = useState<Comment | null>(null)
  const [showCommentMenu, setShowCommentMenu] = useState<Record<string, boolean>>({})

  // Handle submit new comment
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCommentText.trim() || submittingComment) return

    setSubmittingComment(true)
    try {
      const newComment = await createComment({
        content: newCommentText,
        targetType: 'ROADMAP',
        roadmapId,
      })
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
      const newReply = await createComment({
        content: replyText,
        targetType: 'ROADMAP',
        roadmapId,
        replyToCommentId: commentId,
      })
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
    } catch (error) {
      console.error('Error creating reply:', error)
    } finally {
      setSubmittingReplies((prev) => ({ ...prev, [commentId]: false }))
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
    setLoadingComments(true)
    getComments({
      targetType: 'ROADMAP',
      targetId: roadmapId,
      sort: 'new',
      page: 0,
      size: 200,
    })
      .then((data) => {
        setAllComments(data.comments)
        setComments(data.comments.slice(0, 5)) // Show only first 5 comments
        setVisibleCommentCount(5)
      })
      .catch((error) => {
        console.error('Error loading roadmap comments:', error)
        setComments([])
      })
      .finally(() => {
        setLoadingComments(false)
      })
  }, [roadmapId, roadmapName])

  return (
    <div 
      className="node-detail-modal-overlay" 
      onClick={(e) => {
        // Only close if clicking directly on overlay, not on nested modals
        if (e.target === e.currentTarget && !showDeleteModal) {
          onClose()
        }
      }}
    >
      <div
        className="node-detail-modal"
        onClick={(e) => {
          // Don't close modal when clicking inside
          e.stopPropagation()
        }}
      >
        <div className="node-detail-modal-header">
          <div className="node-detail-modal-title-section">
            <h2 className="node-detail-modal-title">Community - {roadmapName}</h2>
          </div>
          <button className="node-detail-modal-close" onClick={onClose}>
            {ROADMAP_MESSAGES.CLOSE_BUTTON}
          </button>
        </div>

        <div className="node-detail-modal-content">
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
                      <form
                        onSubmit={(e) => handleSubmitReply(comment.id, e)}
                        style={{ marginTop: '8px' }}
                      >
                        <input
                          type="text"
                          className="node-detail-modal-comment-input"
                          placeholder="Reply..."
                          value={replyTexts[comment.id] || ''}
                          onChange={(e) => handleReplyChange(comment.id, e.target.value)}
                          onKeyPress={(e) => handleKeyPress(e, comment.id)}
                          disabled={submittingReplies[comment.id]}
                        />
                      </form>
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


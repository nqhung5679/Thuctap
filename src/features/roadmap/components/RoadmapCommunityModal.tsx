import { useState, useEffect, useMemo, useRef } from 'react'
import { getRoadmapComments, createComment, updateComment, deleteComment, isCurrentUserComment, getRoadmapCommentCount, type Comment } from '../services/commentService'
import { STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'
import EmojiPicker, { type EmojiClickData } from 'emoji-picker-react'
import './RoadmapCommunityModal.css'

interface RoadmapCommunityModalProps {
  roadmapId: number
  onClose: () => void
}

export function RoadmapCommunityModal({
  roadmapId,
  onClose,
}: RoadmapCommunityModalProps) {
  const [comments, setComments] = useState<Array<Comment & { nodeKey?: string; nodeName?: string }>>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [commentSort, setCommentSort] = useState<'NEW' | 'RELEVANT'>('NEW')
  const [newCommentText, setNewCommentText] = useState('')
  const [replyTexts, setReplyTexts] = useState<Record<number, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [editingComments, setEditingComments] = useState<Record<number, string>>({})
  const [showCommentMenus, setShowCommentMenus] = useState<Record<number, boolean>>({})
  const [showReplyInputs, setShowReplyInputs] = useState<Record<number, boolean>>({})
  const [deleteConfirmCommentId, setDeleteConfirmCommentId] = useState<number | null>(null)
  const [showEmojiPicker, setShowEmojiPicker] = useState<{ type: 'new' | 'reply'; id?: number } | null>(null)
  const [showReplies, setShowReplies] = useState<Record<number, boolean>>({})
  const [visibleCommentsCount, setVisibleCommentsCount] = useState(10)
  const emojiPickerRef = useRef<HTMLDivElement>(null)
  
  // Check if user is authenticated
  const isAuthenticated = Boolean(getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN))

  // Count total comments including replies
  const totalCommentCount = useMemo(() => {
    const countAllComments = (commentList: Array<Comment & { nodeKey?: string; nodeName?: string }>): number => {
      let count = 0
      for (const comment of commentList) {
        count += 1 // Count the comment itself
        if (comment.replies && comment.replies.length > 0) {
          count += countAllComments(comment.replies as Array<Comment & { nodeKey?: string; nodeName?: string }>)
        }
      }
      return count
    }
    return countAllComments(comments)
  }, [comments])

  // Sort comments based on selected sort option
  const sortedComments = useMemo(() => {
    if (commentSort === 'NEW') {
      // Sort by createdAt descending (newest first)
      return [...comments].sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime()
        const dateB = new Date(b.createdAt).getTime()
        return dateB - dateA
      })
    } else {
      // RELEVANT: Sort by number of replies (most replies first)
      const countReplies = (comment: Comment & { nodeKey?: string; nodeName?: string }): number => {
        if (!comment.replies || comment.replies.length === 0) {
          return 0
        }
        return comment.replies.length + comment.replies.reduce((sum, reply) => {
          return sum + countReplies(reply as Comment & { nodeKey?: string; nodeName?: string })
        }, 0)
      }
      
      return [...comments].sort((a, b) => {
        const repliesA = countReplies(a)
        const repliesB = countReplies(b)
        // If same number of replies, sort by newest
        if (repliesB === repliesA) {
          const dateA = new Date(a.createdAt).getTime()
          const dateB = new Date(b.createdAt).getTime()
          return dateB - dateA
        }
        return repliesB - repliesA
      })
    }
  }, [comments, commentSort])

  // Reset visible comments count when comments or sort changes
  useEffect(() => {
    setVisibleCommentsCount(10)
  }, [comments, commentSort])

  // Get visible comments (paginated)
  const visibleComments = useMemo(() => {
    return sortedComments.slice(0, visibleCommentsCount)
  }, [sortedComments, visibleCommentsCount])

  // Check if there are more comments to show
  const hasMoreComments = sortedComments.length > visibleCommentsCount

  // Load more comments
  const handleLoadMoreComments = () => {
    setVisibleCommentsCount(prev => prev + 10)
  }

  // Load comments when modal opens
  useEffect(() => {
    const loadComments = async () => {
      setLoadingComments(true)
      try {
        const loadedComments = await getRoadmapComments(roadmapId)
        setComments(loadedComments)
      } catch (error) {
        console.error('Error loading roadmap comments:', error)
        setComments([])
      } finally {
        setLoadingComments(false)
      }
    }

    loadComments()
  }, [roadmapId])

  // Close menus, reply inputs, and emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.roadmap-community-modal-comment-menu-container') && 
          !target.closest('.roadmap-community-modal-comment-menu')) {
        setShowCommentMenus({})
      }
      
      // Close reply inputs when clicking outside the reply input wrapper
      // But don't close if clicking on the reply button itself (to toggle)
      if (!target.closest('.roadmap-community-modal-comment-input-wrapper') &&
          !target.closest('.roadmap-community-modal-reply-btn')) {
        setShowReplyInputs({})
      }
      
      // Close emoji picker when clicking outside
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(target) &&
          !target.closest('.roadmap-community-modal-emoji-btn')) {
        setShowEmojiPicker(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Handle submit new comment
  const handleSubmitComment = async () => {
    if (!newCommentText.trim() || submitting) return

    setSubmitting(true)
    try {
      // For roadmap-level comments, nodeKey is null
      const newComment = await createComment(null, roadmapId, newCommentText)
      setNewCommentText('')
      
      // Optimistic update - add new comment immediately
      setComments(prevComments => {
        // Check if comment already exists (avoid duplicates)
        const exists = prevComments.some(c => c.id === newComment.id)
        if (exists) {
          return prevComments
        }
        // Add new comment at the beginning
        return [newComment as any, ...prevComments]
      })
      
      // Also reload comments from server
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        const updatedComments = await getRoadmapComments(roadmapId)
        setComments(updatedComments)
      } catch (reloadError) {
        console.warn('Failed to reload comments, keeping optimistic update:', reloadError)
      }
    } catch (error) {
      console.error('Error creating comment:', error)
      // Try to reload comments to get current state
      try {
        const updatedComments = await getRoadmapComments(roadmapId)
        setComments(updatedComments)
      } catch (reloadError) {
        console.error('Failed to reload comments after create error:', reloadError)
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Handle submit reply
  const handleSubmitReply = async (parentId: number) => {
    const replyText = replyTexts[parentId]
    if (!replyText?.trim() || submitting) return

    setSubmitting(true)
    try {
      const parentComment = findCommentById(parentId, comments)
      // Use nodeKey from parent comment, or null for roadmap-level
      const nodeKey = parentComment?.nodeKey || null
      await createComment(nodeKey, roadmapId, replyText, parentId)
      setReplyTexts(prev => ({ ...prev, [parentId]: '' }))
      setShowReplyInputs(prev => ({ ...prev, [parentId]: false }))
      
      // Reload comments
      const [updatedComments, updatedCount] = await Promise.all([
        getRoadmapComments(roadmapId),
        getRoadmapCommentCount(roadmapId)
      ])
      setComments(updatedComments)
      setCommentCount(updatedCount)
    } catch (error) {
      console.error('Error creating reply:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Find comment by ID
  const findCommentById = (id: number, commentsList: Array<Comment & { nodeKey?: string; nodeName?: string }>): (Comment & { nodeKey?: string; nodeName?: string }) | null => {
    for (const comment of commentsList) {
      if (comment.id === id) return comment
      if (comment.replies) {
        const found = findCommentById(id, comment.replies as Array<Comment & { nodeKey?: string; nodeName?: string }>)
        if (found) return found
      }
    }
    return null
  }

  // Find root comment
  const findRootComment = (commentId: number, allComments: Array<Comment & { nodeKey?: string; nodeName?: string }>): (Comment & { nodeKey?: string; nodeName?: string }) | null => {
    const flattenComments = (comments: Array<Comment & { nodeKey?: string; nodeName?: string }>): Array<Comment & { nodeKey?: string; nodeName?: string }> => {
      const result: Array<Comment & { nodeKey?: string; nodeName?: string }> = []
      const traverse = (items: Array<Comment & { nodeKey?: string; nodeName?: string }>) => {
        for (const item of items) {
          result.push(item)
          if (item.replies) {
            traverse(item.replies as Array<Comment & { nodeKey?: string; nodeName?: string }>)
          }
        }
      }
      traverse(comments)
      return result
    }

    const allFlatComments = flattenComments(allComments)
    const targetComment = allFlatComments.find(c => c.id === commentId)
    if (!targetComment) return null

    if (!targetComment.parentId) {
      return targetComment
    }

    let current = targetComment
    while (current.parentId) {
      const parent = allFlatComments.find(c => c.id === current.parentId)
      if (!parent) break
      if (!parent.parentId) {
        return parent
      }
      current = parent
    }

    return current
  }

  // Handle reply button click
  const handleReplyClick = (commentId: number, _authorName: string) => {
    setShowReplyInputs(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }))
    if (!showReplyInputs[commentId]) {
      const rootComment = findRootComment(commentId, comments)
      const rootAuthorName = rootComment?.author || ''
      const mentionText = rootAuthorName ? `@${rootAuthorName} ` : ''
      setReplyTexts(prev => ({ ...prev, [commentId]: mentionText }))
    }
  }

  // Handle input change for reply
  const handleReplyInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    commentId: number,
    authorName: string
  ) => {
    if (!authorName) {
      setReplyTexts(prev => ({ ...prev, [commentId]: e.target.value }))
      return
    }

    const input = e.target
    const value = e.target.value
    const cursorPosition = input.selectionStart || 0
    const mentionPattern = `@${authorName}`
    const mentionWithSpace = `${mentionPattern} `
    
    if (!value.startsWith(mentionPattern)) {
      const cleanedValue = value.replace(/^@[^\s@]+(?:\s+[^\s@]+)*\s*/, '')
      setReplyTexts(prev => ({ ...prev, [commentId]: mentionWithSpace + cleanedValue }))
      setTimeout(() => {
        const newPosition = Math.min(mentionWithSpace.length + cleanedValue.length, mentionWithSpace.length)
        input.setSelectionRange(newPosition, newPosition)
      }, 0)
      return
    }

    if (cursorPosition > 0 && cursorPosition < mentionWithSpace.length) {
      const textAfterMention = value.substring(mentionWithSpace.length)
      setReplyTexts(prev => ({ ...prev, [commentId]: mentionWithSpace + textAfterMention }))
      setTimeout(() => {
        input.setSelectionRange(mentionWithSpace.length, mentionWithSpace.length)
      }, 0)
    } else {
      setReplyTexts(prev => ({ ...prev, [commentId]: value }))
    }
  }

  // Handle emoji selection
  const handleEmojiClick = (emojiData: EmojiClickData, type: 'new' | 'reply', id?: number) => {
    const emoji = emojiData.emoji
    if (type === 'new') {
      setNewCommentText(prev => prev + emoji)
    } else if (id !== undefined) {
      setReplyTexts(prev => ({ ...prev, [id]: (prev[id] || '') + emoji }))
    }
    setShowEmojiPicker(null)
  }

  // Toggle emoji picker
  const toggleEmojiPicker = (type: 'new' | 'reply', id?: number) => {
    if (showEmojiPicker?.type === type && showEmojiPicker?.id === id) {
      setShowEmojiPicker(null)
    } else {
      setShowEmojiPicker({ type, id })
    }
  }

  // Handle backspace in reply input
  const handleReplyInputKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    commentId: number,
    authorName: string
  ) => {
    if (!authorName) return

    const input = e.currentTarget
    const currentValue = replyTexts[commentId] || ''
    const cursorPosition = input.selectionStart || 0
    const mentionPattern = `@${authorName}`
    const mentionWithSpace = `${mentionPattern} `

    if (e.key === 'Backspace' && cursorPosition > 0) {
      if (cursorPosition <= mentionWithSpace.length) {
        e.preventDefault()
        const textAfter = currentValue.substring(mentionWithSpace.length)
        setReplyTexts(prev => ({ ...prev, [commentId]: textAfter }))
        setTimeout(() => {
          input.setSelectionRange(0, 0)
        }, 0)
      }
    }
  }

  // Handle edit comment
  const handleEditComment = (commentId: number, currentContent: string) => {
    setEditingComments(prev => ({ ...prev, [commentId]: currentContent }))
    setShowCommentMenus(prev => ({ ...prev, [commentId]: false }))
  }

  // Handle save edited comment
  const handleSaveEdit = async (commentId: number) => {
    const editedText = editingComments[commentId]
    if (!editedText?.trim() || submitting) return

    setSubmitting(true)
    try {
      const comment = findCommentById(commentId, comments)
      // Use nodeKey from comment, or null for roadmap-level
      const nodeKey = comment?.nodeKey || null
      await updateComment(nodeKey, roadmapId, commentId, editedText)
      setEditingComments(prev => {
        const newState = { ...prev }
        delete newState[commentId]
        return newState
      })
      
      const [updatedComments, updatedCount] = await Promise.all([
        getRoadmapComments(roadmapId),
        getRoadmapCommentCount(roadmapId)
      ])
      setComments(updatedComments)
      setCommentCount(updatedCount)
    } catch (error) {
      console.error('Error updating comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Handle cancel edit
  const handleCancelEdit = (commentId: number) => {
    setEditingComments(prev => {
      const newState = { ...prev }
      delete newState[commentId]
      return newState
    })
  }

  // Handle delete comment
  const handleDeleteComment = (commentId: number) => {
    setDeleteConfirmCommentId(commentId)
    setShowCommentMenus(prev => ({ ...prev, [commentId]: false }))
  }

  // Confirm delete comment
  const handleConfirmDelete = async () => {
    if (!deleteConfirmCommentId || submitting) return

    setSubmitting(true)
    try {
      const comment = findCommentById(deleteConfirmCommentId, comments)
      // Use nodeKey from comment, or null for roadmap-level
      const nodeKey = comment?.nodeKey || null
      await deleteComment(nodeKey, roadmapId, deleteConfirmCommentId)
      setDeleteConfirmCommentId(null)
      
      const [updatedComments, updatedCount] = await Promise.all([
        getRoadmapComments(roadmapId),
        getRoadmapCommentCount(roadmapId)
      ])
      setComments(updatedComments)
      setCommentCount(updatedCount)
    } catch (error) {
      console.error('Error deleting comment:', error)
    } finally {
      setSubmitting(false)
    }
  }

  // Cancel delete
  const handleCancelDelete = () => {
    setDeleteConfirmCommentId(null)
  }

  // Render comment text with highlighted mentions
  const renderCommentText = (text: string) => {
    const mentionRegex = /@(\d+|[a-zA-ZÀ-ỹ][a-zA-ZÀ-ỹ\s]*?)(?=\s|$)/g
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match

    while ((match = mentionRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index))
      }
      
      parts.push(
        <span key={match.index} className="roadmap-community-modal-comment-mention">
          {match[0]}
        </span>
      )
      
      lastIndex = mentionRegex.lastIndex
    }
    
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex))
    }
    
    return parts.length > 0 ? parts : text
  }

  // Flatten all nested replies to same level
  const flattenReplies = (replies: Comment[]): Comment[] => {
    const result: Comment[] = []
    const traverse = (items: Comment[]) => {
      for (const item of items) {
        // Add the reply itself
        const flattenedItem = { ...item, replies: [] }
        result.push(flattenedItem)
        // Recursively flatten nested replies
        if (item.replies && item.replies.length > 0) {
          traverse(item.replies)
        }
      }
    }
    traverse(replies)
    return result
  }

  // Count total replies including nested ones
  const countTotalReplies = (comment: Comment & { nodeKey?: string; nodeName?: string }): number => {
    if (!comment.replies || comment.replies.length === 0) {
      return 0
    }
    let count = comment.replies.length
    comment.replies.forEach(reply => {
      count += countTotalReplies(reply as Comment & { nodeKey?: string; nodeName?: string })
    })
    return count
  }

  // Toggle show/hide replies
  const toggleShowReplies = (commentId: number) => {
    setShowReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }))
  }

  // Render a single comment or reply item
  const renderCommentItem = (commentItem: Comment & { nodeKey?: string; nodeName?: string }, isReply = false, uniqueKey?: string) => {
    const isEditing = editingComments[commentItem.id] !== undefined
    const isOwner = isCurrentUserComment(commentItem)
    const key = uniqueKey || `${commentItem.id}-${commentItem.nodeKey || 'root'}`

    return (
      <div key={key} className={isReply ? "roadmap-community-modal-comment-reply" : "roadmap-community-modal-comment"}>
        <div
          className="roadmap-community-modal-comment-avatar"
          style={{ backgroundColor: commentItem.avatarColor }}
        >
          {commentItem.avatarUrl ? (
            <img 
              src={commentItem.avatarUrl} 
              alt={commentItem.author}
              className="roadmap-community-modal-comment-avatar-img"
              onError={(e) => {
                // Fallback to initials if image fails to load
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                const parent = target.parentElement
                if (parent) {
                  parent.textContent = commentItem.authorInitials
                }
              }}
            />
          ) : (
            commentItem.authorInitials
          )}
        </div>
        <div className="roadmap-community-modal-comment-content">
          <div className="roadmap-community-modal-comment-header">
            <span className="roadmap-community-modal-comment-author">{commentItem.author}</span>
            {commentItem.nodeName && (
              <span className="roadmap-community-modal-comment-node-name">({commentItem.nodeName})</span>
            )}
            <span className="roadmap-community-modal-comment-time">{commentItem.timeAgo}</span>
            
            {isOwner && (
              <div className="roadmap-community-modal-comment-menu-container">
                <button 
                  className="roadmap-community-modal-comment-menu-btn" 
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowCommentMenus(prev => ({ ...prev, [commentItem.id]: !prev[commentItem.id] }))
                  }}
                >
                  ⋯
                </button>
                {showCommentMenus[commentItem.id] && (
                  <div className="roadmap-community-modal-comment-menu">
                    <button 
                      className="roadmap-community-modal-comment-menu-item" 
                      onClick={() => handleEditComment(commentItem.id, commentItem.content)}
                    >
                      Chỉnh sửa
                    </button>
                    <button 
                      className="roadmap-community-modal-comment-menu-item roadmap-community-modal-comment-menu-item-delete" 
                      onClick={() => handleDeleteComment(commentItem.id)}
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {isEditing ? (
            <div className="roadmap-community-modal-comment-edit-wrapper">
              <input
                type="text"
                className="roadmap-community-modal-comment-edit-input"
                value={editingComments[commentItem.id] || ''}
                onChange={(e) => setEditingComments(prev => ({ ...prev, [commentItem.id]: e.target.value }))}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSaveEdit(commentItem.id)
                  }
                  if (e.key === 'Escape') {
                    handleCancelEdit(commentItem.id)
                  }
                }}
                disabled={submitting}
                autoFocus
              />
              <div className="roadmap-community-modal-comment-edit-actions">
                <button 
                  className="roadmap-community-modal-comment-action-btn" 
                  onClick={() => handleSaveEdit(commentItem.id)}
                  disabled={submitting}
                >
                  Lưu
                </button>
                <button 
                  className="roadmap-community-modal-comment-action-btn" 
                  onClick={() => handleCancelEdit(commentItem.id)}
                  disabled={submitting}
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <div className="roadmap-community-modal-comment-text">{renderCommentText(commentItem.content)}</div>
          )}
          
          {!isEditing && (
            <div className="roadmap-community-modal-comment-actions-row">
              <button
                className="roadmap-community-modal-reply-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  if (isAuthenticated) {
                    handleReplyClick(commentItem.id, commentItem.author)
                  }
                }}
                disabled={!isAuthenticated}
                style={{ opacity: !isAuthenticated ? 0.5 : 1, cursor: !isAuthenticated ? 'not-allowed' : 'pointer' }}
              >
                Trả lời
              </button>
            </div>
          )}

          {showReplyInputs[commentItem.id] && !isEditing && (
            <div className="roadmap-community-modal-comment-input-wrapper">
              <div className="roadmap-community-modal-comment-input-container">
                <input
                  type="text"
                  placeholder="Reply..."
                  className="roadmap-community-modal-comment-input"
                  value={replyTexts[commentItem.id] || ''}
                  onChange={(e) => {
                    handleReplyInputChange(e, commentItem.id, commentItem.author)
                  }}
                  onKeyDown={(e) => {
                    handleReplyInputKeyDown(e, commentItem.id, commentItem.author)
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSubmitReply(commentItem.id)
                    }
                  }}
                  disabled={submitting}
                  autoFocus
                />
                <button
                  type="button"
                  className="roadmap-community-modal-emoji-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleEmojiPicker('reply', commentItem.id)
                  }}
                  disabled={submitting}
                >
                  😊
                </button>
              </div>
              {showEmojiPicker?.type === 'reply' && showEmojiPicker?.id === commentItem.id && (
                <div className="roadmap-community-modal-emoji-picker-wrapper" ref={emojiPickerRef}>
                  <EmojiPicker
                    onEmojiClick={(emojiData) => handleEmojiClick(emojiData, 'reply', commentItem.id)}
                    width={350}
                    height={400}
                  />
                </div>
              )}
            </div>
          )}

          {/* Replies Toggle Button */}
          {commentItem.replies && commentItem.replies.length > 0 && (
            <button
              className="roadmap-community-modal-show-replies-btn"
              onClick={() => toggleShowReplies(commentItem.id)}
            >
              {showReplies[commentItem.id] 
                ? 'Ẩn phản hồi' 
                : `Xem tất cả ${countTotalReplies(commentItem)} phản hồi`}
            </button>
          )}

          {/* Render replies */}
          {commentItem.replies && commentItem.replies.length > 0 && showReplies[commentItem.id] && (
            <div className="roadmap-community-modal-comment-replies">
              {flattenReplies(commentItem.replies).map((reply, index) => 
                renderCommentItem(reply, true, `${commentItem.id}-${reply.id}-${index}`)
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div 
      className="roadmap-community-modal-overlay" 
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="roadmap-community-modal"
        onClick={(e) => {
          e.stopPropagation()
        }}
      >
        <div className="roadmap-community-modal-header">
          <h2 className="roadmap-community-modal-title">Community - Toàn bộ Roadmap</h2>
          <button className="roadmap-community-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="roadmap-community-modal-content">
          {/* Community Header with Sort */}
          <div className="roadmap-community-modal-community-header">
            <h3 className="roadmap-community-modal-community-title">
              Community {totalCommentCount > 0 && <span className="roadmap-community-modal-community-count">({totalCommentCount})</span>}
            </h3>
            <select
              className="roadmap-community-modal-community-sort"
              value={commentSort}
              onChange={(e) => setCommentSort(e.target.value as 'NEW' | 'RELEVANT')}
            >
              <option value="NEW">New</option>
              <option value="RELEVANT">Relevant</option>
            </select>
          </div>

          {loadingComments ? (
            <div className="roadmap-community-modal-loading">Đang tải...</div>
          ) : sortedComments.length === 0 ? (
            <div className="roadmap-community-modal-empty">Chưa có bình luận nào</div>
          ) : (
            <div className="roadmap-community-modal-comments">
              {visibleComments.map((comment, index) => renderCommentItem(comment, false, `${comment.id}-${comment.nodeKey || 'root'}-${index}`))}
              {hasMoreComments && (
                <button
                  className="roadmap-community-modal-load-more-comments-btn"
                  onClick={handleLoadMoreComments}
                >
                  Xem thêm
                </button>
              )}
            </div>
          )}

          {/* New Comment Input */}
          <div className="roadmap-community-modal-new-comment">
            {!isAuthenticated ? (
              <div className="roadmap-community-modal-comment-login-prompt">
                <p>Vui lòng đăng nhập để bình luận</p>
              </div>
            ) : (
              <div className="roadmap-community-modal-comment-input-wrapper">
                <div className="roadmap-community-modal-comment-input-container">
                  <input
                    type="text"
                    placeholder="Viết bình luận..."
                    className="roadmap-community-modal-new-comment-input"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSubmitComment()
                      }
                    }}
                    disabled={submitting}
                  />
                  <button
                    type="button"
                    className="roadmap-community-modal-emoji-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleEmojiPicker('new')
                    }}
                    disabled={submitting}
                  >
                    😊
                  </button>
                </div>
                {showEmojiPicker?.type === 'new' && (
                  <div className="roadmap-community-modal-emoji-picker-wrapper" ref={emojiPickerRef}>
                    <EmojiPicker
                      onEmojiClick={(emojiData) => handleEmojiClick(emojiData, 'new')}
                      width={350}
                      height={400}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmCommentId !== null && (
        <div className="roadmap-community-modal-delete-overlay" onClick={handleCancelDelete}>
          <div className="roadmap-community-modal-delete-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="roadmap-community-modal-delete-title">Xác nhận xóa</div>
            <div className="roadmap-community-modal-delete-message">
              Bạn có chắc chắn muốn xóa bình luận này?
            </div>
            <div className="roadmap-community-modal-delete-actions">
              <button
                className="roadmap-community-modal-delete-btn roadmap-community-modal-delete-btn-cancel"
                onClick={handleCancelDelete}
                disabled={submitting}
              >
                Hủy
              </button>
              <button
                className="roadmap-community-modal-delete-btn roadmap-community-modal-delete-btn-confirm"
                onClick={handleConfirmDelete}
                disabled={submitting}
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


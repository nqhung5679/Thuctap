import { useState, useEffect, useRef } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import React from 'react'
import type { Node } from '@xyflow/react'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import type { AssessmentInfo } from '../types'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import { mapApiResponseToAssessmentInfo } from '../services/assessmentService'
import type { AssessmentOverviewApiData } from '../types'
import { AssessmentOverviewModal } from './AssessmentOverviewModal'
import { getComments, createComment, updateComment, deleteComment, isCurrentUserComment, type Comment } from '../services/commentService'
import { STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'
import EmojiPicker, { type EmojiClickData } from 'emoji-picker-react'
import './NodeDetailModal.css'


interface NodeDetailModalProps {
  node: Node<RoadmapFlowNodeData> | null
  onClose: () => void
}

export function NodeDetailModal({
  node,
  onClose,
}: NodeDetailModalProps): React.ReactElement | null {
  // All hooks must be called before any early returns
  const { id: roadmapIdParam } = useParams<{ id: string }>()
  const location = useLocation()
  const [showPreAssessment, setShowPreAssessment] = useState(false)
  const [commentSort, setCommentSort] = useState<'NEW' | 'RELEVANT'>('NEW')
  const [assessment, setAssessment] = useState<AssessmentInfo | null>(null)
  const [loadingAssessment, setLoadingAssessment] = useState(false)
  const [showReplyInputs, setShowReplyInputs] = useState<Record<number, boolean>>({})
  const [comments, setComments] = useState<Comment[]>([])
  const [loadingComments, setLoadingComments] = useState(false)
  const [newCommentText, setNewCommentText] = useState('')
  const [replyTexts, setReplyTexts] = useState<Record<number, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [editingComments, setEditingComments] = useState<Record<number, string>>({})
  const [showCommentMenus, setShowCommentMenus] = useState<Record<number, boolean>>({})
  const [deleteConfirmCommentId, setDeleteConfirmCommentId] = useState<number | null>(null)
  const [showEmojiPicker, setShowEmojiPicker] = useState<{ type: 'new' | 'reply'; id?: number } | null>(null)
  const [showReplies, setShowReplies] = useState<Record<number, boolean>>({})
  const [visibleCommentsCount, setVisibleCommentsCount] = useState(10)
  const emojiPickerRef = useRef<HTMLDivElement>(null)

  // Check if user is authenticated
  const isAuthenticated = Boolean(getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN))

  // Count total comments including replies
  const totalCommentCount = React.useMemo(() => {
    const countAllComments = (commentList: Comment[]): number => {
      let count = 0
      for (const comment of commentList) {
        count += 1 // Count the comment itself
        if (comment.replies && comment.replies.length > 0) {
          count += countAllComments(comment.replies)
        }
      }
      return count
    }
    return countAllComments(comments)
  }, [comments])

  // Sort comments based on selected sort option
  const sortedComments = React.useMemo(() => {
    if (commentSort === 'NEW') {
      // Sort by createdAt descending (newest first)
      return [...comments].sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime()
        const dateB = new Date(b.createdAt).getTime()
        return dateB - dateA
      })
    } else {
      // RELEVANT: Sort by number of replies (most replies first)
      const countReplies = (comment: Comment): number => {
        if (!comment.replies || comment.replies.length === 0) {
          return 0
        }
        return comment.replies.length + comment.replies.reduce((sum, reply) => {
          return sum + countReplies(reply)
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
  React.useEffect(() => {
    setVisibleCommentsCount(10)
  }, [comments, commentSort])

  // Get visible comments (paginated)
  const visibleComments = React.useMemo(() => {
    return sortedComments.slice(0, visibleCommentsCount)
  }, [sortedComments, visibleCommentsCount])

  // Check if there are more comments to show
  const hasMoreComments = sortedComments.length > visibleCommentsCount

  // Load more comments
  const handleLoadMoreComments = () => {
    setVisibleCommentsCount(prev => prev + 10)
  }

  // Load comments when node changes
  useEffect(() => {
    if (!node || !roadmapIdParam) {
      setComments([])
      return
    }

    const loadComments = async () => {
      setLoadingComments(true)
      try {
        // Get nodeKey from URL query parameter first, fallback to node.id
        const searchParams = new URLSearchParams(location.search)
        const nodeKeyFromUrl = searchParams.get('node')
        const nodeKey = nodeKeyFromUrl || node?.id
        
        if (!nodeKey) {
          setComments([])
          return
        }
        
        const roadmapId = parseInt(roadmapIdParam, 10)
        const loadedComments = await getComments(nodeKey, roadmapId)
        setComments(loadedComments)
      } catch (error) {
        console.error('Error loading comments:', error)
        setComments([])
      } finally {
        setLoadingComments(false)
      }
    }

    loadComments()
  }, [node, roadmapIdParam, location.search])

  // Close menus and emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      // Close menu if clicking outside menu container and menu itself
      if (!target.closest('.node-detail-modal-comment-menu-container') && 
          !target.closest('.node-detail-modal-comment-menu')) {
        setShowCommentMenus({})
      }
      
      // Close emoji picker when clicking outside
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(target) &&
          !target.closest('.node-detail-modal-emoji-btn')) {
        setShowEmojiPicker(null)
      }
    }
    
    // Use capture phase to catch clicks before they bubble
    document.addEventListener('click', handleClickOutside, true)
    return () => {
      document.removeEventListener('click', handleClickOutside, true)
    }
  }, [])

  // Load assessment overview when opening pre-assessment modal
  useEffect(() => {
    if (!node || !roadmapIdParam || !showPreAssessment) {
      // Reset assessment when modal is closed
      if (!showPreAssessment) {
        setAssessment(null)
        setLoadingAssessment(false)
      }
      return
    }
    
    // Load assessment when modal opens
    if (showPreAssessment && !loadingAssessment) {
      const loadAssessment = () => {
        setLoadingAssessment(true)
        try {
          // Debug: Log node data to see what we're getting from API
          console.log('[NodeDetailModal] Node data:', node.data)
          console.log('[NodeDetailModal] Assessment overview:', node.data.assessmentOverview)
          console.log('[NodeDetailModal] All node.data keys:', Object.keys(node.data))
          
          // Check if assessment overview is already available in node data
          // Support both camelCase and snake_case from API
          const assessmentOverview = (node.data.assessmentOverview || 
            (node.data as any).assessment_overview) as AssessmentOverviewApiData | null | undefined
          
          if (assessmentOverview) {
            console.log('[NodeDetailModal] Found assessment overview:', assessmentOverview)
            // Use assessment overview from node data (already loaded from API)
            const assessmentData = mapApiResponseToAssessmentInfo(assessmentOverview)
            setAssessment(assessmentData)
            setLoadingAssessment(false)
          } else {
            console.warn('[NodeDetailModal] No assessment overview found in node data')
            // This should not happen if API is working correctly
            setAssessment(null)
            setLoadingAssessment(false)
            throw new Error('Assessment overview not available. Please ensure the node has an assessment configured.')
          }
        } catch (error) {
          console.error('Error loading assessment overview:', error)
          setAssessment(null)
          setLoadingAssessment(false)
        }
      }
      loadAssessment()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPreAssessment, node, roadmapIdParam])

  // Early return after all hooks
  if (!node) return null

  const nodeData = node.data
  const iconName = nodeData.rawDataJson?.icon as string | undefined
  const IconComponent = getIconComponent(iconName)
  const hasDescription = Boolean(nodeData.description)
  
  // Check if node has assessment (only show Take Assessment button if assessment exists)
  const hasAssessment = Boolean(
    nodeData.assessmentOverview && 
    nodeData.assessmentOverview.assessment && 
    nodeData.assessmentOverview.assessment.id &&
    typeof nodeData.assessmentOverview.assessment.id === 'number'
  )

  const handleStartAssessment = () => {
    // AssessmentOverviewModal will handle navigation
    setShowPreAssessment(false)
    onClose()
    // Reset assessment when closing
    setAssessment(null)
  }

  const handleClosePreAssessment = () => {
    setShowPreAssessment(false)
    // Reset assessment when closing
    setAssessment(null)
  }

  // Get nodeKey from URL or node
  const getNodeKey = (): string | null => {
    const searchParams = new URLSearchParams(location.search)
    const nodeKeyFromUrl = searchParams.get('node')
    return nodeKeyFromUrl || node?.id || null
  }

  // Handle submit new comment
  const handleSubmitComment = async () => {
    if (!newCommentText.trim() || !roadmapIdParam || submitting) return

    const nodeKey = getNodeKey() // Can be null for roadmap-level comments
    const commentText = newCommentText.trim()

    setSubmitting(true)
    try {
      const roadmapId = parseInt(roadmapIdParam, 10)
      
      // Create comment
      const newComment = await createComment(nodeKey, roadmapId, commentText)
      setNewCommentText('')
      
      // Add the new comment to the list immediately (optimistic update)
      setComments(prevComments => {
        // Check if comment already exists (avoid duplicates)
        const exists = prevComments.some(c => c.id === newComment.id)
        if (exists) {
          return prevComments
        }
        // Add new comment at the beginning
        return [newComment, ...prevComments]
      })
      
      // Also reload comments from server to ensure we have the latest data
      // But only update if we get valid results, otherwise keep optimistic update
      try {
        const searchParams = new URLSearchParams(location.search)
        const nodeKeyFromUrl = searchParams.get('node')
        const nodeKeyToUse = nodeKeyFromUrl || node?.id
        
        if (nodeKeyToUse) {
          // Small delay to ensure backend has saved the comment
          await new Promise(resolve => setTimeout(resolve, 500))
          const updatedComments = await getComments(nodeKeyToUse, roadmapId)
          
          // Only update if we got comments back, otherwise keep optimistic update
          // This handles the case where nodeId is not found and we fallback to roadmap comments
          // In that case, we want to keep the optimistic update since the comment was created for this node
          if (updatedComments && updatedComments.length > 0) {
            // Check if our new comment is in the updated list
            const hasNewComment = updatedComments.some(c => c.id === newComment.id)
            if (hasNewComment) {
              // Update with server data
              setComments(updatedComments)
            } else {
              // New comment not in server response (likely because nodeId wasn't found)
              // Keep optimistic update but merge with server comments to avoid duplicates
              setComments(prevComments => {
                const serverCommentIds = new Set(updatedComments.map(c => c.id))
                const optimisticComments = prevComments.filter(c => !serverCommentIds.has(c.id))
                return [...optimisticComments, ...updatedComments]
              })
            }
          }
          // If updatedComments is empty, keep the optimistic update
        }
      } catch (reloadError) {
        // If reload fails, keep the optimistic update
        console.warn('Failed to reload comments, keeping optimistic update:', reloadError)
      }
    } catch (error) {
      console.error('Error creating comment:', error)
      // Try to reload comments to get current state
      try {
        const roadmapId = parseInt(roadmapIdParam, 10)
        const searchParams = new URLSearchParams(location.search)
        const nodeKeyFromUrl = searchParams.get('node')
        const nodeKeyToUse = nodeKeyFromUrl || node?.id
        if (nodeKeyToUse) {
          const updatedComments = await getComments(nodeKeyToUse, roadmapId)
          setComments(updatedComments)
        }
      } catch (reloadError) {
        console.error('Error reloading comments:', reloadError)
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Handle submit reply
  const handleSubmitReply = async (parentId: number) => {
    const replyText = replyTexts[parentId]
    if (!replyText?.trim() || !roadmapIdParam || submitting) return

    const nodeKey = getNodeKey()
    if (!nodeKey) return

    setSubmitting(true)
    try {
      const roadmapId = parseInt(roadmapIdParam, 10)
      const newReply = await createComment(nodeKey, roadmapId, replyText, parentId)
      
      setReplyTexts(prev => ({ ...prev, [parentId]: '' }))
      setShowReplyInputs(prev => ({ ...prev, [parentId]: false }))
      
      // Update comments optimistically - add reply to parent comment
      setComments(prevComments => {
        const updateCommentWithReply = (comment: Comment): Comment => {
          if (comment.id === parentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), newReply]
            }
          }
          if (comment.replies) {
            return {
              ...comment,
              replies: comment.replies.map(updateCommentWithReply)
            }
          }
          return comment
        }
        return prevComments.map(updateCommentWithReply)
      })
      
      // Also reload comments from server
      try {
        await new Promise(resolve => setTimeout(resolve, 500))
        const updatedComments = await getComments(nodeKey, roadmapId)
        setComments(updatedComments)
      } catch (reloadError) {
        console.warn('Failed to reload comments after reply, keeping optimistic update:', reloadError)
      }
    } catch (error) {
      console.error('Error creating reply:', error)
    } finally {
      setSubmitting(false)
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
    if (!editedText?.trim() || !roadmapIdParam || submitting) return

    const nodeKey = getNodeKey()
    if (!nodeKey) return

    setSubmitting(true)
    try {
      const roadmapId = parseInt(roadmapIdParam, 10)
      await updateComment(nodeKey, roadmapId, commentId, editedText)
      setEditingComments(prev => {
        const newState = { ...prev }
        delete newState[commentId]
        return newState
      })
      
      // Reload comments
      const updatedComments = await getComments(nodeKey, roadmapId)
      setComments(updatedComments)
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

  // Handle delete comment - show confirmation modal
  const handleDeleteComment = (commentId: number) => {
    setDeleteConfirmCommentId(commentId)
    setShowCommentMenus(prev => ({ ...prev, [commentId]: false }))
  }

  // Confirm delete comment
  const handleConfirmDelete = async () => {
    if (!deleteConfirmCommentId || !roadmapIdParam || submitting) return

    const nodeKey = getNodeKey()
    if (!nodeKey) return

    setSubmitting(true)
    try {
      const roadmapId = parseInt(roadmapIdParam, 10)
      await deleteComment(nodeKey, roadmapId, deleteConfirmCommentId)
      setDeleteConfirmCommentId(null)
      
      // Reload comments
      const updatedComments = await getComments(nodeKey, roadmapId)
      setComments(updatedComments)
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

  // Flatten all nested replies to same level
  const flattenReplies = (reply: Comment): Comment[] => {
    const result: Comment[] = [reply]
    if (reply.replies && reply.replies.length > 0) {
      reply.replies.forEach(nested => {
        result.push(...flattenReplies(nested))
      })
    }
    return result
  }

  // Count total replies including nested ones
  const countTotalReplies = (comment: Comment): number => {
    if (!comment.replies || comment.replies.length === 0) {
      return 0
    }
    let count = comment.replies.length
    comment.replies.forEach(reply => {
      count += countTotalReplies(reply)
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

  // Render comment text with highlighted mentions
  const renderCommentText = (text: string) => {
    // Match @mentions - @ followed by digits (userId) or text
    // Pattern: @ followed by digits (for userId) or alphanumeric characters
    const mentionRegex = /@(\d+|[a-zA-ZÀ-ỹ][a-zA-ZÀ-ỹ\s]*?)(?=\s|$)/g
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match

    while ((match = mentionRegex.exec(text)) !== null) {
      // Add text before mention
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index))
      }
      
      // Add highlighted mention (include @ symbol)
      parts.push(
        <span key={match.index} className="node-detail-modal-comment-mention">
          {match[0]}
        </span>
      )
      
      lastIndex = mentionRegex.lastIndex
    }
    
    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex))
    }
    
    return parts.length > 0 ? parts : text
  }

  // Find root comment (original comment) from any comment/reply
  const findRootComment = (commentId: number, allComments: Comment[]): Comment | null => {
    // Flatten all comments to search
    const flattenComments = (comments: Comment[]): Comment[] => {
      const result: Comment[] = []
      const traverse = (items: Comment[]) => {
        for (const item of items) {
          result.push(item)
          if (item.replies && item.replies.length > 0) {
            traverse(item.replies)
          }
        }
      }
      traverse(comments)
      return result
    }

    const allFlatComments = flattenComments(allComments)
    const targetComment = allFlatComments.find(c => c.id === commentId)
    if (!targetComment) return null

    // If this comment has no parent, it's the root
    if (!targetComment.parentId) {
      return targetComment
    }

    // Find parent and traverse up to root
    let current = targetComment
    while (current.parentId) {
      const parent = allFlatComments.find(c => c.id === current.parentId)
      if (!parent) break
      if (!parent.parentId) {
        return parent // Found root
      }
      current = parent
    }

    return current
  }

  // Handle reply button click - add @authorName mention of root comment
  const handleReplyClick = (commentId: number, _authorName: string) => {
    setShowReplyInputs(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }))
    if (!showReplyInputs[commentId]) {
      // Find root comment to get its author name
      const rootComment = findRootComment(commentId, comments)
      const rootAuthorName = rootComment?.author || ''
      // Add @authorName mention when opening reply input
      const mentionText = rootAuthorName ? `@${rootAuthorName} ` : ''
      setReplyTexts(prev => ({ ...prev, [commentId]: mentionText }))
    }
  }

  // Handle input change for reply - protect @authorName from editing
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
    
    // If @authorName is missing, restore it
    if (!value.startsWith(mentionPattern)) {
      // Remove any existing @mention pattern and restore @authorName
      // Match @ followed by any characters (including spaces) until space or end
      const cleanedValue = value.replace(/^@[^\s@]+(?:\s+[^\s@]+)*\s*/, '')
      setReplyTexts(prev => ({ ...prev, [commentId]: mentionWithSpace + cleanedValue }))
      // Restore cursor position after @authorName
      setTimeout(() => {
        const newPosition = Math.min(mentionWithSpace.length + cleanedValue.length, mentionWithSpace.length)
        input.setSelectionRange(newPosition, newPosition)
      }, 0)
      return
    }

    // Check if user is trying to edit inside @authorName (before the space)
    if (cursorPosition > 0 && cursorPosition < mentionWithSpace.length) {
      // User is editing inside @authorName, prevent it by restoring
      const textAfterMention = value.substring(mentionWithSpace.length)
      setReplyTexts(prev => ({ ...prev, [commentId]: mentionWithSpace + textAfterMention }))
      // Restore cursor to after @authorName
      setTimeout(() => {
        input.setSelectionRange(mentionWithSpace.length, mentionWithSpace.length)
      }, 0)
    } else {
      // User is editing after @authorName, allow it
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

  // Handle backspace in reply input - delete entire @authorName if backspace at start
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

    // If backspace and cursor is inside or right after @authorName, delete entire mention
    if (e.key === 'Backspace' && cursorPosition > 0) {
      // If cursor is inside or right after @authorName (including the space)
      if (cursorPosition <= mentionWithSpace.length) {
        e.preventDefault()
        // Delete entire @authorName including space
        const textAfter = currentValue.substring(mentionWithSpace.length)
        setReplyTexts(prev => ({ ...prev, [commentId]: textAfter }))
        // Set cursor to start
        setTimeout(() => {
          input.setSelectionRange(0, 0)
        }, 0)
      }
    }
  }

  // Render a single reply item
  const renderReplyItem = (replyItem: Comment) => {
    const isOwner = isCurrentUserComment(replyItem)
    const isEditing = editingComments[replyItem.id] !== undefined

    return (
      <div key={replyItem.id} className="node-detail-modal-comment-reply">
        <div
          className="node-detail-modal-comment-avatar"
          style={{ backgroundColor: replyItem.avatarColor }}
        >
          {replyItem.avatarUrl ? (
            <img 
              src={replyItem.avatarUrl} 
              alt={replyItem.author}
              className="node-detail-modal-comment-avatar-img"
              onError={(e) => {
                // Fallback to initials if image fails to load
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                const parent = target.parentElement
                if (parent) {
                  parent.textContent = replyItem.authorInitials
                }
              }}
            />
          ) : (
            replyItem.authorInitials
          )}
        </div>
        <div className="node-detail-modal-comment-content">
          <div className="node-detail-modal-comment-header">
            <span className="node-detail-modal-comment-author">{replyItem.author}</span>
            <span className="node-detail-modal-comment-time">{replyItem.timeAgo}</span>
            {isOwner && !isEditing && (
              <div className="node-detail-modal-comment-menu-container">
                <button
                  className="node-detail-modal-comment-menu-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    // Close other menus first
                    setShowCommentMenus(prev => {
                      const newState: Record<number, boolean> = {}
                      newState[replyItem.id] = !prev[replyItem.id]
                      return newState
                    })
                  }}
                >
                  ⋯
                </button>
                {showCommentMenus[replyItem.id] && (
                  <div 
                    className="node-detail-modal-comment-menu"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      className="node-detail-modal-comment-menu-item"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEditComment(replyItem.id, replyItem.content)
                      }}
                    >
                      Chỉnh sửa
                    </button>
                    <button
                      className="node-detail-modal-comment-menu-item node-detail-modal-comment-menu-item-delete"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteComment(replyItem.id)
                      }}
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Edit Mode */}
          {isEditing ? (
            <div className="node-detail-modal-comment-edit-wrapper">
              <input
                type="text"
                className="node-detail-modal-comment-edit-input"
                value={editingComments[replyItem.id] || ''}
                onChange={(e) => {
                  setEditingComments(prev => ({ ...prev, [replyItem.id]: e.target.value }))
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSaveEdit(replyItem.id)
                  }
                  if (e.key === 'Escape') {
                    handleCancelEdit(replyItem.id)
                  }
                }}
                disabled={submitting}
                autoFocus
              />
              <div className="node-detail-modal-comment-edit-actions">
                <button
                  className="node-detail-modal-comment-action-btn"
                  onClick={() => handleSaveEdit(replyItem.id)}
                  disabled={submitting}
                >
                  Lưu
                </button>
                <button
                  className="node-detail-modal-comment-action-btn"
                  onClick={() => handleCancelEdit(replyItem.id)}
                  disabled={submitting}
                >
                  Hủy
                </button>
              </div>
            </div>
          ) : (
            <div className="node-detail-modal-comment-text">{renderCommentText(replyItem.content)}</div>
          )}
          
          {/* Reply Link - Only show when not editing */}
          {!isEditing && (
            <div className="node-detail-modal-comment-actions-row">
              <button
                className="node-detail-modal-reply-btn"
                          onClick={() => handleReplyClick(replyItem.id, replyItem.author)}
              >
                Trả lời
              </button>
            </div>
          )}

          {/* Reply Input - Show when clicked */}
          {showReplyInputs[replyItem.id] && !isEditing && (
            <div className="node-detail-modal-comment-input-wrapper">
              <div className="node-detail-modal-comment-input-container">
                <input
                  type="text"
                  placeholder="Reply..."
                  className="node-detail-modal-comment-input"
                  value={replyTexts[replyItem.id] || ''}
                  onChange={(e) => {
                    handleReplyInputChange(e, replyItem.id, replyItem.author)
                  }}
                  onKeyDown={(e) => {
                    handleReplyInputKeyDown(e, replyItem.id, replyItem.author)
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSubmitReply(replyItem.id)
                    }
                  }}
                  disabled={submitting}
                  autoFocus
                />
                <button
                  type="button"
                  className="node-detail-modal-emoji-btn"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleEmojiPicker('reply', replyItem.id)
                  }}
                  disabled={submitting}
                >
                  😊
                </button>
              </div>
              {showEmojiPicker?.type === 'reply' && showEmojiPicker?.id === replyItem.id && (
                <div className="node-detail-modal-emoji-picker-wrapper" ref={emojiPickerRef}>
                  <EmojiPicker
                    onEmojiClick={(emojiData) => handleEmojiClick(emojiData, 'reply', replyItem.id)}
                    width={350}
                    height={400}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div 
      className="node-detail-modal-overlay" 
      onClick={(e) => {
        // Only close if clicking directly on overlay
        if (e.target === e.currentTarget) {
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
            <h2 className="node-detail-modal-title">{nodeData.name || nodeData.label}</h2>
            {(nodeData.roadmapLink || roadmapIdParam) && (
              <button
                className="node-detail-modal-open-roadmap-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  // Nếu có roadmapLink, mở roadmap đó, nếu không thì mở roadmap hiện tại
                  const roadmapId = nodeData.roadmapLink?.id || (roadmapIdParam ? parseInt(roadmapIdParam, 10) : null)
                  if (roadmapId && !isNaN(roadmapId)) {
                    const roadmapUrl = `/user/roadmap/${roadmapId}`
                    window.open(roadmapUrl, '_blank', 'noopener,noreferrer')
                  }
                }}
                title={nodeData.roadmapLink ? `Mở roadmap: ${nodeData.roadmapLink.name}` : "Mở roadmap trong tab mới"}
                aria-label={nodeData.roadmapLink ? `Mở roadmap: ${nodeData.roadmapLink.name}` : "Mở roadmap trong tab mới"}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 9V12C12 12.5304 11.7893 13.0391 11.4142 13.4142C11.0391 13.7893 10.5304 14 10 14H4C3.46957 14 2.96086 13.7893 2.58579 13.4142C2.21071 13.0391 2 12.5304 2 12V4C2 3.46957 2.21071 2.96086 2.58579 2.58579C2.96086 2.21071 3.46957 2 4 2H7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M10 2H14V6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6 10L14 2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
          <button className="node-detail-modal-close" onClick={onClose}>
            {ROADMAP_MESSAGES.CLOSE_BUTTON}
          </button>
        </div>

        <div className="node-detail-modal-content">
          {hasDescription && (
            <div className="node-detail-modal-description">
              {nodeData.description}
            </div>
          )}

          {hasAssessment && (
            <div className="node-detail-modal-actions">
              <button
                className="node-detail-modal-assessment-btn"
                onClick={() => {
                  if (!isAuthenticated) return
                  // Reset assessment when opening modal to trigger fresh load
                  setAssessment(null)
                  setShowPreAssessment(true)
                }}
                disabled={!isAuthenticated}
                style={{ 
                  opacity: !isAuthenticated ? 0.5 : 1, 
                  cursor: !isAuthenticated ? 'not-allowed' : 'pointer' 
                }}
              >
                Take Assessment
              </button>
            </div>
          )}

          {/* Resources Section */}
          {nodeData.resources && nodeData.resources.length > 0 && (
            <div className={`node-detail-modal-resources ${!hasAssessment ? 'node-detail-modal-resources--no-assessment' : ''}`}>
              <h3 className="node-detail-modal-resources-title">Resources:</h3>
              <div className="node-detail-modal-resources-list">
                {nodeData.resources.map((resource) => {
                  const resourceType = resource.resource_type?.toUpperCase() || 'LINK'
                  const resourceName = resource.name || 'Resource'
                  
                  // Map resource type to display name
                  const getTypeDisplayName = (type: string) => {
                    switch (type) {
                      case 'COURSE':
                        return 'Course'
                      case 'LINK':
                        return 'Link'
                      case 'FILE':
                        return 'File'
                      default:
                        return type
                    }
                  }
                  
                  const typeDisplayName = getTypeDisplayName(resourceType)
                  
                  return (
                    <a
                      key={resource.id}
                      href={resource.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="node-detail-modal-resource-item"
                    >
                      <span className={`node-detail-modal-resource-tag node-detail-modal-resource-tag-${resourceType.toLowerCase()}`}>
                        {typeDisplayName}
                      </span>
                      <span className="node-detail-modal-resource-text">{resourceName}</span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* Community Section */}
          <div className="node-detail-modal-community">
            <div className="node-detail-modal-community-header">
              <h3 className="node-detail-modal-community-title">
                Community {totalCommentCount > 0 && <span className="node-detail-modal-community-count">({totalCommentCount})</span>}
              </h3>
              <select
                className="node-detail-modal-community-sort"
                value={commentSort}
                onChange={(e) => setCommentSort(e.target.value as 'NEW' | 'RELEVANT')}
              >
                <option value="NEW">New</option>
                <option value="RELEVANT">Relevant</option>
              </select>
            </div>
            
            {/* Comments List */}
            <div className="node-detail-modal-comments-list">
              {loadingComments ? (
                <div className="node-detail-modal-loading">Loading comments...</div>
              ) : sortedComments.length === 0 ? (
                <div className="node-detail-modal-empty-comments">
                  No comments yet. Be the first to comment!
                </div>
              ) : (
                <>
                  {visibleComments.map((comment) => (
                  <div key={comment.id} className="node-detail-modal-comment">
                    <div
                      className="node-detail-modal-comment-avatar"
                      style={{ backgroundColor: comment.avatarColor }}
                    >
                      {comment.avatarUrl ? (
                        <img 
                          src={comment.avatarUrl} 
                          alt={comment.author}
                          className="node-detail-modal-comment-avatar-img"
                          onError={(e) => {
                            // Fallback to initials if image fails to load
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                            const parent = target.parentElement
                            if (parent) {
                              parent.textContent = comment.authorInitials
                            }
                          }}
                        />
                      ) : (
                        comment.authorInitials
                      )}
                    </div>
                    <div className="node-detail-modal-comment-content">
                      <div className="node-detail-modal-comment-header">
                        <span className="node-detail-modal-comment-author">{comment.author}</span>
                        <span className="node-detail-modal-comment-time">{comment.timeAgo}</span>
                        {isAuthenticated && isCurrentUserComment(comment) && editingComments[comment.id] === undefined && (
                          <div className="node-detail-modal-comment-menu-container">
                            <button
                              className="node-detail-modal-comment-menu-btn"
                              onClick={(e) => {
                                e.stopPropagation()
                                // Close other menus first
                                setShowCommentMenus(prev => {
                                  const newState: Record<number, boolean> = {}
                                  newState[comment.id] = !prev[comment.id]
                                  return newState
                                })
                              }}
                            >
                              ⋯
                            </button>
                            {showCommentMenus[comment.id] && (
                              <div 
                                className="node-detail-modal-comment-menu"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  className="node-detail-modal-comment-menu-item"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleEditComment(comment.id, comment.content)
                                  }}
                                >
                                  Chỉnh sửa
                                </button>
                                <button
                                  className="node-detail-modal-comment-menu-item node-detail-modal-comment-menu-item-delete"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleDeleteComment(comment.id)
                                  }}
                                >
                                  Xóa
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Edit Mode */}
                      {editingComments[comment.id] !== undefined ? (
                        <div className="node-detail-modal-comment-edit-wrapper">
                          <input
                            type="text"
                            className="node-detail-modal-comment-edit-input"
                            value={editingComments[comment.id] || ''}
                            onChange={(e) => {
                              setEditingComments(prev => ({ ...prev, [comment.id]: e.target.value }))
                            }}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault()
                                handleSaveEdit(comment.id)
                              }
                              if (e.key === 'Escape') {
                                handleCancelEdit(comment.id)
                              }
                            }}
                            disabled={submitting}
                            autoFocus
                          />
                          <div className="node-detail-modal-comment-edit-actions">
                            <button
                              className="node-detail-modal-comment-action-btn"
                              onClick={() => handleSaveEdit(comment.id)}
                              disabled={submitting}
                            >
                              Lưu
                            </button>
                            <button
                              className="node-detail-modal-comment-action-btn"
                              onClick={() => handleCancelEdit(comment.id)}
                              disabled={submitting}
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="node-detail-modal-comment-text">{renderCommentText(comment.content)}</div>
                      )}
                      
                      {/* Reply Link - Only show when not editing */}
                      {editingComments[comment.id] === undefined && (
                        <div className="node-detail-modal-comment-actions-row">
                          <button
                            className="node-detail-modal-reply-btn"
                            onClick={() => isAuthenticated && handleReplyClick(comment.id, comment.author)}
                            disabled={!isAuthenticated}
                            style={{ opacity: !isAuthenticated ? 0.5 : 1, cursor: !isAuthenticated ? 'not-allowed' : 'pointer' }}
                          >
                            Trả lời
                          </button>
                        </div>
                      )}

                      {/* Reply Input - Show when clicked */}
                      {showReplyInputs[comment.id] && editingComments[comment.id] === undefined && (
                        <div className="node-detail-modal-comment-input-wrapper">
                          <div className="node-detail-modal-comment-input-container">
                            <input
                              type="text"
                              placeholder="Reply..."
                              className="node-detail-modal-comment-input"
                              value={replyTexts[comment.id] || ''}
                              onChange={(e) => {
                                handleReplyInputChange(e, comment.id, comment.author)
                              }}
                              onKeyDown={(e) => {
                                handleReplyInputKeyDown(e, comment.id, comment.author)
                              }}
                              onKeyPress={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault()
                                  handleSubmitReply(comment.id)
                                }
                              }}
                              disabled={submitting}
                            />
                            <button
                              type="button"
                              className="node-detail-modal-emoji-btn"
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleEmojiPicker('reply', comment.id)
                              }}
                              disabled={submitting}
                            >
                              😊
                            </button>
                          </div>
                          {showEmojiPicker?.type === 'reply' && showEmojiPicker?.id === comment.id && (
                            <div className="node-detail-modal-emoji-picker-wrapper" ref={emojiPickerRef}>
                              <EmojiPicker
                                onEmojiClick={(emojiData) => handleEmojiClick(emojiData, 'reply', comment.id)}
                                width={350}
                                height={400}
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Replies Toggle Button */}
                      {comment.replies && comment.replies.length > 0 && (
                        <button
                          className="node-detail-modal-show-replies-btn"
                          onClick={() => toggleShowReplies(comment.id)}
                        >
                          {showReplies[comment.id] 
                            ? 'Ẩn phản hồi' 
                            : `Xem tất cả ${countTotalReplies(comment)} phản hồi`}
                        </button>
                      )}

                      {/* Replies - All replies at same level (flattened) */}
                      {comment.replies && comment.replies.length > 0 && showReplies[comment.id] && (
                        <div className="node-detail-modal-comment-replies">
                          {comment.replies.map((reply) => {
                            // Flatten all nested replies to same level
                            const allReplies = flattenReplies(reply)
                            return (
                              <React.Fragment key={reply.id}>
                                {allReplies.map((replyItem) => renderReplyItem(replyItem))}
                              </React.Fragment>
                            )
                          })}
                        </div>
                      )}
        </div>
      </div>
                  ))}
                  {hasMoreComments && (
                    <button
                      className="node-detail-modal-load-more-comments-btn"
                      onClick={handleLoadMoreComments}
                    >
                      Xem thêm
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Comment Input */}
            <div className="node-detail-modal-comment-input-wrapper">
              {!isAuthenticated ? (
                <div className="node-detail-modal-comment-login-prompt">
                  <p>Vui lòng đăng nhập để bình luận</p>
                </div>
              ) : (
                <>
                  <div className="node-detail-modal-comment-input-container">
                    <input
                      type="text"
                      placeholder="Viết bình luận..."
                      className="node-detail-modal-comment-input"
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
                      className="node-detail-modal-emoji-btn"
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
                    <div className="node-detail-modal-emoji-picker-wrapper" ref={emojiPickerRef}>
                      <EmojiPicker
                        onEmojiClick={(emojiData) => handleEmojiClick(emojiData, 'new')}
                        width={350}
                        height={400}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Overview Modal */}
      {showPreAssessment && (
        <AssessmentOverviewModal
          assessment={assessment}
          loading={loadingAssessment}
          onClose={handleClosePreAssessment}
          onStart={handleStartAssessment}
          roadmapId={roadmapIdParam ? parseInt(roadmapIdParam, 10) : undefined}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmCommentId !== null && (
        <div className="node-detail-modal-delete-overlay" onClick={handleCancelDelete}>
          <div className="node-detail-modal-delete-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="node-detail-modal-delete-title">Xác nhận xóa</div>
            <div className="node-detail-modal-delete-message">
              Bạn có chắc chắn muốn xóa bình luận này?
            </div>
            <div className="node-detail-modal-delete-actions">
              <button
                className="node-detail-modal-delete-btn node-detail-modal-delete-btn-cancel"
                onClick={handleCancelDelete}
                disabled={submitting}
              >
                Hủy
              </button>
              <button
                className="node-detail-modal-delete-btn node-detail-modal-delete-btn-confirm"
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


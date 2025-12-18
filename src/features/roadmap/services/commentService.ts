import { get, post, put, del } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem, normalizeImageUrl } from '@/shared/utils'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'

export type CommentSort = 'new' | 'relevant'

export interface CommentUserSummary {
  id: string
  name: string
  avatarUrl?: string
}

export interface Comment {
  id: string
  userId: string
  userName: string
  avatar: string
  avatarUrl?: string
  content: string
  createdAt: string
  updatedAt?: string
  replyToUserId?: string
  replyToUserName?: string
  replies: Comment[]
}

interface CommentResponse {
  id: number
  content: string
  status?: string
  created_at: string
  updated_at?: string
  user?: {
    id: number
    name: string
    avatar_url?: string
  }
  reply_to_user?: {
    id: number
    name: string
    avatar_url?: string
  }
  replies?: CommentResponse[]
}

interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

const getAvatarInitials = (name: string): string => {
  const parts = name.trim().split(' ')
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return name.substring(0, 2).toUpperCase()
}

const getAvatarColor = (userId: string): string => {
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']
  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[hash % colors.length]
}

export const getCommentAvatarColor = (userId: string): string => getAvatarColor(userId)

export const formatRelativeTime = (timestamp: string): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)

  if (diffMins < 1) return 'Vừa xong'
  if (diffMins < 60) return `${diffMins} phút trước`
  if (diffHours < 24) return `${diffHours} giờ trước`
  if (diffDays < 7) return `${diffDays} ngày trước`
  if (diffWeeks < 4) return `${diffWeeks} tuần trước`
  if (diffMonths < 12) return `${diffMonths} tháng trước`
  return `${Math.floor(diffDays / 365)} năm trước`
}

const mapCommentResponse = (item: CommentResponse): Comment => {
  const userName = item.user?.name || 'Ẩn danh'
  const userId = item.user?.id != null ? String(item.user.id) : ''
  const replyToUserId = item.reply_to_user?.id != null ? String(item.reply_to_user.id) : undefined
  const replyToUserName = item.reply_to_user?.name
  const avatarUrl = normalizeImageUrl(item.user?.avatar_url)

  return {
    id: String(item.id),
    userId,
    userName,
    avatar: getAvatarInitials(userName),
    avatarUrl,
    content: item.content ?? '',
    createdAt: item.created_at,
    updatedAt: item.updated_at,
    replyToUserId,
    replyToUserName,
    replies: (item.replies || []).map(mapCommentResponse),
  }
}

const mapSort = (sort?: CommentSort): string => {
  if (sort === 'relevant') return 'POPULAR'
  return 'NEWEST'
}

export const getComments = async (params: {
  targetType: 'NODE' | 'ROADMAP'
  targetId: number
  nodeKey?: string // Chỉ dùng để debug/log, không gửi lên backend
  sort?: CommentSort
  page?: number
  size?: number
}): Promise<{ comments: Comment[]; total: number }> => {
  // Backend GET endpoint chỉ nhận targetType và targetId, không nhận nodeKey
  const response = await get<ApiResponse<PageResponse<CommentResponse>>>(API_ENDPOINTS.COMMENT.BASE, {
    targetType: params.targetType,
    targetId: params.targetId,
    sort: mapSort(params.sort),
    page: params.page ?? 0,
    size: params.size ?? 50,
  })
  const data = unwrapApiResponse(response)
  const comments = (data?.content || []).map(mapCommentResponse)
  return { comments, total: data?.totalElements ?? comments.length }
}

export const createComment = async (payload: {
  content: string
  targetType: 'NODE' | 'ROADMAP'
  roadmapId: number
  nodeKey?: string
  replyToCommentId?: string
}): Promise<Comment> => {
  // Backend sẽ tự động set target_id dựa trên nodeKey và roadmapId
  // Nếu có nodeKey, backend sẽ tìm nodeId và set targetType='NODE', target_id=nodeId
  // Nếu không có nodeKey, backend sẽ set targetType='ROADMAP', target_id=roadmapId
  // Vì vậy, target_id trong request có thể là null hoặc roadmapId (backend sẽ override)
  const body = {
    content: payload.content,
    target_type: payload.targetType,
    target_id: payload.targetType === 'ROADMAP' ? payload.roadmapId : null, // Backend sẽ tự set khi có nodeKey
    reply_to_comment_id: payload.replyToCommentId ? Number(payload.replyToCommentId) : null,
    node_key: payload.nodeKey || null, // Quan trọng: Luôn gửi nodeKey nếu có để backend tìm đúng nodeId
    roadmap_id: payload.roadmapId,
  }

  console.log('Sending createComment request:', body)
  const response = await post<ApiResponse<CommentResponse>>(API_ENDPOINTS.COMMENT.BASE, body)
  const data = unwrapApiResponse(response)
  console.log('createComment response:', data)
  return mapCommentResponse(data)
}

export const updateComment = async (commentId: string, content: string): Promise<Comment> => {
  const response = await put<ApiResponse<CommentResponse>>(
    `${API_ENDPOINTS.COMMENT.BASE}/${commentId}`,
    { content }
  )
  const data = unwrapApiResponse(response)
  return mapCommentResponse(data)
}

export const deleteComment = async (commentId: string): Promise<void> => {
  await del<ApiResponse<string>>(`${API_ENDPOINTS.COMMENT.BASE}/${commentId}`)
}

export const isCurrentUserComment = (comment: Comment): boolean => {
  const user = getStorageItem<{ id?: number | string }>(STORAGE_KEYS.USER)
  if (!user?.id) return false
  return String(user.id) === String(comment.userId)
}


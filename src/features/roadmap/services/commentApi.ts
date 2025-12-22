import { get, post, put, del } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'
import type { CommentResponse, CreateCommentRequest, UpdateCommentRequest } from '../types'

// Backend CommentResponse type
interface BackendCommentResponse {
  id: number
  content: string
  status: string
  created_at: string
  updated_at: string
  user: {
    id: number
    name: string
    avatar_url?: string
  }
  reply_to_user?: {
    id: number
    name: string
    avatar_url?: string
  }
  replies?: BackendCommentResponse[]
}

// Backend paginated response
interface BackendCommentPageResponse {
  content: BackendCommentResponse[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

/**
 * Get comments for a target (node or roadmap)
 */
export async function getCommentsApi(
  targetType: 'ROADMAP' | 'NODE',
  targetId: number,
  sort: 'NEWEST' | 'OLDEST' | 'POPULAR' = 'NEWEST',
  page: number = 0,
  size: number = 100,
  skipAuth: boolean = false
): Promise<BackendCommentResponse[]> {
  try {
    const { get } = await import('@/services/api')
    const params: any = {
      targetType,
      sort,
      page,
      size,
    };

    // LOGIC FIX: Map targetId vào đúng tên param mà Backend yêu cầu
    if (targetType === 'ROADMAP') {
      params.roadmapId = targetId; // Gửi key "roadmapId"
    }

    // Hoặc nếu Backend CHỈ dùng roadmapId cho mọi trường hợp (ít khả năng):
    // params.roadmapId = targetId;

    const response = await get<ApiResponse<BackendCommentPageResponse>>(
      API_ENDPOINTS.COMMENT.BASE,
      params // Truyền object params đã sửa
    );

    // Handle null response (401 when skipAuth is true)
    if (!response) {
      return []
    }

    const unwrapped = unwrapApiResponse(response)
    return unwrapped?.content || []
  } catch (error) {
    // For public access, return empty array instead of throwing
    if (skipAuth) {
      console.warn('Error fetching comments (public access):', error)
      return []
    }
    console.error('Error fetching comments:', error)
    throw error
  }
}

/**
 * Create a new comment
 */
export async function createCommentApi(
  request: CreateCommentRequest
): Promise<BackendCommentResponse> {
  try {
    const response = await post<ApiResponse<BackendCommentResponse>>(
      API_ENDPOINTS.COMMENT.BASE,
      request
    )

    return unwrapApiResponse(response)!
  } catch (error) {
    console.error('Error creating comment:', error)
    throw error
  }
}

/**
 * Update a comment
 */
export async function updateCommentApi(
  commentId: number,
  request: UpdateCommentRequest
): Promise<BackendCommentResponse> {
  try {
    const response = await put<ApiResponse<BackendCommentResponse>>(
      `${API_ENDPOINTS.COMMENT.BASE}/${commentId}`,
      request
    )

    return unwrapApiResponse(response)!
  } catch (error) {
    console.error('Error updating comment:', error)
    throw error
  }
}

/**
 * Delete a comment
 */
export async function deleteCommentApi(commentId: number): Promise<void> {
  try {
    await del<ApiResponse<string>>(`${API_ENDPOINTS.COMMENT.BASE}/${commentId}`)
  } catch (error) {
    console.error('Error deleting comment:', error)
    throw error
  }
}

/**
 * Get comment count for roadmap
 */
export async function getRoadmapCommentCountApi(roadmapId: number): Promise<number> {
  try {
    const response = await get<ApiResponse<number>>(
      API_ENDPOINTS.COMMENT.COUNT_ROADMAP,
      { roadmapId }
    )

    return unwrapApiResponse(response) || 0
  } catch (error) {
    console.error('Error fetching roadmap comment count:', error)
    return 0
  }
}

/**
 * Get comment count for node
 */
export async function getNodeCommentCountApi(
  roadmapId: number,
  nodeKey: string
): Promise<number> {
  try {
    const response = await get<ApiResponse<number>>(
      API_ENDPOINTS.COMMENT.COUNT_NODE,
      { roadmapId, nodeKey }
    )

    return unwrapApiResponse(response) || 0
  } catch (error) {
    console.error('Error fetching node comment count:', error)
    return 0
  }
}


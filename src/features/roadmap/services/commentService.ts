// Comment service - using real API
import { 
  getCommentsApi, 
  createCommentApi, 
  updateCommentApi, 
  deleteCommentApi,
  getRoadmapCommentCountApi,
  getNodeCommentCountApi,
  type BackendCommentResponse 
} from './commentApi'
import type { CommentResponse as BackendCommentResponseType } from '../types'
import { normalizeImageUrl } from '@/shared/utils'

export interface Comment {
  id: number
  author: string
  authorInitials: string
  avatarColor: string
  avatarUrl?: string
  content: string
  timeAgo: string
  createdAt: string
  replies?: Comment[]
  parentId?: number
  nodeKey?: string
  roadmapId?: number
  userId?: number
}

// Format relative time
function formatRelativeTime(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  const now = new Date()
  const diffMs = now.getTime() - dateObj.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Vừa xong'
  if (diffMins < 60) return `${diffMins} phút trước`
  if (diffHours < 24) return `${diffHours} giờ trước`
  if (diffDays < 7) return `${diffDays} ngày trước`
  return dateObj.toLocaleDateString('vi-VN')
}

// Get avatar color based on name
function getAvatarColor(name: string): string {
  const colors = [
    '#ec4899', // pink
    '#14b8a6', // teal
    '#3b82f6', // blue
    '#f59e0b', // amber
    '#8b5cf6', // purple
    '#ef4444', // red
    '#10b981', // green
  ]
  const index = name.charCodeAt(0) % colors.length
  return colors[index]
}

// Get initials from name
function getInitials(name: string): string {
  const parts = name.split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

// Get current user
function getCurrentUser() {
  try {
    const userStr = localStorage.getItem('auth_user')
    if (userStr) {
      const user = JSON.parse(userStr)
      return {
        id: user.id || 1,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User',
        initials: getInitials(`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User'),
        avatarColor: getAvatarColor(`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User'),
      }
    }
  } catch {
    // Fall through to default
  }
  
  return {
    id: 1,
    name: 'Người dùng',
    initials: 'ND',
    avatarColor: '#6b7280',
  }
}

/**
 * Map backend comment response to frontend Comment format
 */
function mapBackendCommentToFrontend(
  backendComment: BackendCommentResponse,
  nodeKey?: string,
  roadmapId?: number,
  parentId?: number
): Comment {
  const authorName = backendComment.user?.name || 'Unknown'
  const replies = backendComment.replies?.map(reply => 
    mapBackendCommentToFrontend(reply, nodeKey, roadmapId, backendComment.id)
  ) || []

  // Normalize avatar URL if present
  const avatarUrl = backendComment.user?.avatar_url
    ? normalizeImageUrl(backendComment.user.avatar_url)
    : undefined

  return {
    id: backendComment.id,
    author: authorName,
    authorInitials: getInitials(authorName),
    avatarColor: getAvatarColor(authorName),
    avatarUrl,
    content: backendComment.content,
    timeAgo: formatRelativeTime(backendComment.created_at),
    createdAt: backendComment.created_at,
    replies: replies.length > 0 ? replies : undefined,
    parentId, // Use provided parentId (for replies) or undefined (for root comments)
    nodeKey,
    roadmapId,
    userId: backendComment.user?.id,
  }
}

/**
 * Build nested replies structure from flat list
 */
function buildReplies(commentId: number, allComments: Comment[]): Comment[] {
  const directReplies = allComments
    .filter(c => c.parentId === commentId)
    .map(reply => ({
      ...reply,
      timeAgo: formatRelativeTime(reply.createdAt),
      replies: buildReplies(reply.id, allComments),
    }))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  
  return directReplies
}

// Cache for nodeKey -> nodeId mapping
const nodeIdCache = new Map<string, number>()

// Cache for comments by nodeKey (to persist comments when nodeId is not found)
// Use localStorage to persist across page refreshes
const CACHE_STORAGE_KEY = 'roadmap_comments_cache'

function getCommentsFromStorage(): Map<string, Comment[]> {
  try {
    const stored = localStorage.getItem(CACHE_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      const map = new Map<string, Comment[]>()
      Object.entries(parsed).forEach(([key, value]) => {
        map.set(key, value as Comment[])
      })
      return map
    }
  } catch (error) {
    console.error('Error reading comments cache from storage:', error)
  }
  return new Map<string, Comment[]>()
}

function saveCommentsToStorage(cache: Map<string, Comment[]>) {
  try {
    const obj: Record<string, Comment[]> = {}
    cache.forEach((value, key) => {
      obj[key] = value
    })
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(obj))
  } catch (error) {
    console.error('Error saving comments cache to storage:', error)
  }
}

const commentsCache = getCommentsFromStorage()

/**
 * Get nodeId from nodeKey by calling backend API
 * We need to get nodeId to query comments for a specific node
 * Uses cache to avoid repeated API calls
 */
async function getNodeIdFromNodeKey(roadmapId: number, nodeKey: string): Promise<number | null> {
  const cacheKey = `${roadmapId}_${nodeKey}`
  
  // Check cache first
  if (nodeIdCache.has(cacheKey)) {
    return nodeIdCache.get(cacheKey)!
  }
  
  try {
    // Try to get nodeId from builder API
    // Note: Builder API's NodeResponse doesn't include id field directly
    // We need to check if there's a way to get it from the response
    const { get } = await import('@/services/api')
    const { API_ENDPOINTS } = await import('@/shared/constants')
    const { unwrapApiResponse } = await import('@/shared/utils/http')
    
    // Get builder data
    const builderResponse = await get<any>(API_ENDPOINTS.ROADMAP.BUILDER.GET.replace(':id', roadmapId.toString()))
    const builderData = unwrapApiResponse(builderResponse)
    
    if (builderData?.nodes) {
      // Try to find node by nodeKey
      // Note: Builder API doesn't return nodeId, but we can check data_json
      const node = builderData.nodes.find((n: any) => 
        n.node_key === nodeKey || 
        n.key === nodeKey ||
        (n.data_json && (n.data_json as any).node_key === nodeKey)
      )
      
      // If node found, try to get id from data_json or other fields
      if (node) {
        // Check if data_json contains id
        if (node.data_json?.id) {
          const nodeId = node.data_json.id
          nodeIdCache.set(cacheKey, nodeId)
          return nodeId
        }
        // Check if node has id field directly (in case backend adds it later)
        if (node.id) {
          nodeIdCache.set(cacheKey, node.id)
          return node.id
        }
      }
    }
    
    return null
  } catch (error) {
    // Silently fail - will fallback to roadmap comments
    return null
  }
}

/**
 * Get comments for a node
 */
export async function getComments(
  nodeKey: string,
  roadmapId: number
): Promise<Comment[]> {
  try {
    // Check if user is authenticated for public access
    const { getStorageItem } = await import('@/shared/utils')
    const { STORAGE_KEYS } = await import('@/shared/constants')
    const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
    const skipAuth = !token
    
    // Get nodeId from nodeKey
    const nodeId = await getNodeIdFromNodeKey(roadmapId, nodeKey)
    
    if (!nodeId) {
      // Cannot get nodeId from nodeKey - backend limitation
      // Try to get from cache first
      const cacheKey = `${roadmapId}_${nodeKey}`
      const cachedComments = commentsCache.get(cacheKey)
      if (cachedComments && cachedComments.length > 0) {
        // Rebuild nested structure from cached comments to ensure replies are under parent
        const allCommentsMap = new Map<number, Comment>()
        const flattenComments = (comments: Comment[]) => {
          comments.forEach(c => {
            allCommentsMap.set(c.id, c)
            if (c.replies) {
              flattenComments(c.replies)
            }
          })
        }
        flattenComments(cachedComments)
        
        // Build nested structure from flat list
        const buildNestedFromFlat = (): Comment[] => {
          const rootComments: Comment[] = []
          const allComments = Array.from(allCommentsMap.values())
          
          // Find root comments (no parentId or parentId not in map)
          allComments.forEach(comment => {
            if (!comment.parentId || !allCommentsMap.has(comment.parentId)) {
              rootComments.push(comment)
            }
          })
          
          // Build replies for each root comment recursively
          const buildRepliesForComment = (commentId: number): Comment[] => {
            const replies: Comment[] = []
            allComments.forEach(comment => {
              if (comment.parentId === commentId) {
                // Recalculate timeAgo from createdAt
                const updatedComment = {
                  ...comment,
                  timeAgo: formatRelativeTime(comment.createdAt),
                  replies: buildRepliesForComment(comment.id).length > 0 
                    ? buildRepliesForComment(comment.id) 
                    : undefined
                }
                replies.push(updatedComment)
              }
            })
            return replies.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
          }
          
          return rootComments.map(root => {
            // Recalculate timeAgo from createdAt
            return {
              ...root,
              timeAgo: formatRelativeTime(root.createdAt),
              replies: buildRepliesForComment(root.id).length > 0 
                ? buildRepliesForComment(root.id) 
                : undefined
            }
          }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        }
        
        return buildNestedFromFlat()
      }
      
      // Fallback to roadmap-level comments
      // Note: Node-specific comments won't be shown until backend provides a way to query by nodeKey
      const backendComments = await getCommentsApi('ROADMAP', roadmapId, 'NEWEST', 0, 100, skipAuth)
      const processedComments = processNestedComments(backendComments, nodeKey, roadmapId)
      
      // Cache the comments (even if they're roadmap-level, they might include node comments)
      if (processedComments.length > 0) {
        commentsCache.set(cacheKey, processedComments)
        saveCommentsToStorage(commentsCache)
      }
      
      return processedComments
    }
    
    // Get comments for the node
    // Backend only returns root comments (parent is null)
    // Note: Backend's CommentMapper sets replies to empty ArrayList,
    // so we only get root comments without nested replies
    // We'll process what we get - if backend starts returning nested structure, it will work
    const backendRootComments = await getCommentsApi('NODE', nodeId, 'NEWEST', 0, 1000, skipAuth)
    
    // Process comments - if backend has nested replies, they'll be included
    const processedComments = processNestedComments(backendRootComments, nodeKey, roadmapId)
    
    // Merge with cached comments to include replies that might not be in server response
    const cacheKey = `${roadmapId}_${nodeKey}`
    const cachedComments = commentsCache.get(cacheKey) || []
    
    // Build a map of all comments (from cache and server)
    const allCommentsMap = new Map<number, Comment>()
    
    // Add cached comments first (they might have replies with parentId)
    const flattenComments = (comments: Comment[]) => {
      comments.forEach(c => {
        allCommentsMap.set(c.id, c)
        if (c.replies) {
          flattenComments(c.replies)
        }
      })
    }
    flattenComments(cachedComments)
    
    // Add/update with server comments (server takes precedence for root comments)
    flattenComments(processedComments)
    
      // Build nested structure from all comments using parentId
      const buildNestedFromFlat = (): Comment[] => {
        const rootComments: Comment[] = []
        const allComments = Array.from(allCommentsMap.values())
        
        // Find root comments (no parentId or parentId not in map)
        allComments.forEach(comment => {
          if (!comment.parentId || !allCommentsMap.has(comment.parentId)) {
            rootComments.push(comment)
          }
        })
        
        // Build replies for each root comment recursively
        const buildRepliesForComment = (commentId: number): Comment[] => {
          const replies: Comment[] = []
          allComments.forEach(comment => {
            if (comment.parentId === commentId) {
              // Recalculate timeAgo from createdAt
              const updatedComment = {
                ...comment,
                timeAgo: formatRelativeTime(comment.createdAt),
                replies: buildRepliesForComment(comment.id).length > 0 
                  ? buildRepliesForComment(comment.id) 
                  : undefined
              }
              replies.push(updatedComment)
            }
          })
          return replies.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        }
        
        return rootComments.map(root => {
          // Recalculate timeAgo from createdAt
          return {
            ...root,
            timeAgo: formatRelativeTime(root.createdAt),
            replies: buildRepliesForComment(root.id).length > 0 
              ? buildRepliesForComment(root.id) 
              : undefined
          }
        }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      }
    
    const mergedComments = buildNestedFromFlat()
    
    // Update cache with merged comments
    commentsCache.set(cacheKey, mergedComments)
    saveCommentsToStorage(commentsCache)
    
    return mergedComments
  } catch (error) {
    console.error('Error fetching comments:', error)
    // Try to return cached comments if available
    const cacheKey = `${roadmapId}_${nodeKey}`
    const cachedComments = commentsCache.get(cacheKey)
    return cachedComments || []
  }
}


/**
 * Process nested comments from backend response
 * Backend returns flat list (only root comments), replies field is empty
 * We'll map what we get - if backend provides nested replies in the future, they'll be handled
 */
function processNestedComments(
  backendComments: BackendCommentResponse[],
  nodeKey?: string,
  roadmapId?: number
): Comment[] {
  // Backend returns only root comments
  // If backend has nested replies in the response, map them recursively
  const mapWithReplies = (comment: BackendCommentResponse, parentId?: number): Comment => {
    const mapped = mapBackendCommentToFrontend(comment, nodeKey, roadmapId, parentId)
    // If backend provides replies, map them recursively with parentId = comment.id
    if (comment.replies && comment.replies.length > 0) {
      mapped.replies = comment.replies.map(reply => mapWithReplies(reply, comment.id))
    }
    return mapped
  }
  
  return backendComments.map(comment => mapWithReplies(comment))
}

/**
 * Get all comments for a roadmap (across all nodes)
 */
export async function getRoadmapComments(roadmapId: number): Promise<Array<Comment & { nodeKey?: string; nodeName?: string }>> {
  try {
    // Check if user is authenticated for public access
    const { getStorageItem } = await import('@/shared/utils')
    const { STORAGE_KEYS } = await import('@/shared/constants')
    const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
    const skipAuth = !token
    
    // Get all comments from all nodes in the roadmap
    const { get } = await import('@/services/api')
    const { API_ENDPOINTS } = await import('@/shared/constants')
    const { unwrapApiResponse } = await import('@/shared/utils/http')
    
    // Get builder data to get all nodes
    const builderResponse = await get<any>(
      API_ENDPOINTS.ROADMAP.BUILDER.GET.replace(':id', roadmapId.toString()),
      undefined,
      { skipAuth }
    )
    const builderData = unwrapApiResponse(builderResponse)
    
    // Get roadmap-level comments
    const roadmapComments = await getCommentsApi('ROADMAP', roadmapId, 'NEWEST', 0, 1000, skipAuth)
    
    // Get comments from all nodes
    const allNodeComments: Array<{ comment: BackendCommentResponse; nodeKey: string; nodeName: string }> = []
    
    if (builderData?.nodes && Array.isArray(builderData.nodes)) {
      console.log('getRoadmapComments - builderData.nodes:', builderData.nodes)
      
      // Process nodes in parallel for better performance
      const nodePromises = builderData.nodes.map(async (node: any) => {
        const nodeKey = node.node_key || node.key || node.id
        const nodeName = node.data_json?.title || node.data_json?.name || node.label || nodeKey || 'Unknown Node'
        
        if (!nodeKey) {
          console.warn('Node missing nodeKey:', node)
          return []
        }
        
        try {
          // Try to get nodeId
          const nodeId = await getNodeIdFromNodeKey(roadmapId, nodeKey)
          console.log(`getRoadmapComments - node ${nodeKey} (${nodeName}): nodeId =`, nodeId)
          
          if (nodeId) {
            // Get comments for this node
            const nodeComments = await getCommentsApi('NODE', nodeId, 'NEWEST', 0, 1000, skipAuth)
            console.log(`getRoadmapComments - node ${nodeKey} comments:`, nodeComments.length)
            
            // Also get cached comments to include replies that might not be in server response
            const cacheKey = `${roadmapId}_${nodeKey}`
            const cachedComments = commentsCache.get(cacheKey) || []
            
            // Flatten cached comments to get all replies with parentId preserved
            const flattenCachedComments = (comments: Comment[], parentId?: number): Array<{ comment: BackendCommentResponse; parentId?: number }> => {
              const result: Array<{ comment: BackendCommentResponse; parentId?: number }> = []
              comments.forEach(c => {
                // Convert cached comment to backend format
                const backendComment: BackendCommentResponse = {
                  id: c.id,
                  content: c.content,
                  status: 'ACTIVE',
                  created_at: c.createdAt,
                  updated_at: c.createdAt,
                  user: {
                    id: c.userId || 0,
                    name: c.author,
                    avatar_url: c.avatarUrl || undefined,
                  },
                  replies: [],
                }
                result.push({ comment: backendComment, parentId: c.parentId || parentId })
                
                // Recursively flatten nested replies
                if (c.replies && c.replies.length > 0) {
                  result.push(...flattenCachedComments(c.replies, c.id))
                }
              })
              return result
            }
            
            const allCachedComments = flattenCachedComments(cachedComments)
            
            // Merge: use server comments for root comments, but include cached replies
            const serverCommentIds = new Set(nodeComments.map(c => c.id))
            const cachedReplies = allCachedComments.filter(({ comment }) => 
              comment.id && (comment.id in serverCommentIds === false) // Include if not in server response
            )
            
            // Combine server comments and cached replies
            const serverCommentsWithParent = nodeComments.map(comment => ({ comment, parentId: undefined }))
            const allCommentsForNode = [...serverCommentsWithParent, ...cachedReplies]
            
            return allCommentsForNode.map(({ comment, parentId }) => ({ comment, nodeKey, nodeName, parentId }))
          } else {
            // If nodeId not found, try to get comments from cache
            const cacheKey = `${roadmapId}_${nodeKey}`
            const cachedComments = commentsCache.get(cacheKey)
            if (cachedComments && cachedComments.length > 0) {
              console.log(`getRoadmapComments - using cached comments for node ${nodeKey}:`, cachedComments.length)
              // Flatten cached comments to get all replies with parentId preserved
              const flattenCachedComments = (comments: Comment[], parentId?: number): Array<{ comment: BackendCommentResponse; parentId?: number }> => {
                const result: Array<{ comment: BackendCommentResponse; parentId?: number }> = []
                comments.forEach(c => {
                  // Convert cached comment to backend format
                  const backendComment: BackendCommentResponse = {
                    id: c.id,
                    content: c.content,
                    status: 'ACTIVE',
                    created_at: c.createdAt,
                    updated_at: c.createdAt,
                    user: {
                      id: c.userId || 0,
                      name: c.author,
                      avatar_url: c.avatarUrl || undefined,
                    },
                    replies: [],
                  }
                  result.push({ comment: backendComment, parentId: c.parentId || parentId })
                  
                  // Recursively flatten nested replies
                  if (c.replies && c.replies.length > 0) {
                    result.push(...flattenCachedComments(c.replies, c.id))
                  }
                })
                return result
              }
              
              const allCachedComments = flattenCachedComments(cachedComments)
              
              return allCachedComments.map(({ comment, parentId }) => ({ comment, nodeKey, nodeName, parentId }))
            }
          }
        } catch (error) {
          console.warn(`Failed to get comments for node ${nodeKey}:`, error)
        }
        
        return []
      })
      
      const nodeResults = await Promise.all(nodePromises)
      nodeResults.forEach(result => {
        allNodeComments.push(...result)
      })
      
      console.log('getRoadmapComments - allNodeComments:', allNodeComments.length)
    } else {
      console.warn('getRoadmapComments - builderData.nodes is not an array:', builderData?.nodes)
    }
    
    // Also get comments from cache for all nodes (in case nodeId resolution failed)
    const cachedCommentsWithNodeInfo: Array<{ comment: Comment; nodeKey: string; nodeName: string }> = []
    if (builderData?.nodes && Array.isArray(builderData.nodes)) {
      for (const node of builderData.nodes) {
        const nodeKey = node.node_key || node.key || node.id
        const nodeName = node.data_json?.title || node.data_json?.name || node.label || nodeKey || 'Unknown Node'
        
        if (nodeKey) {
          const cacheKey = `${roadmapId}_${nodeKey}`
          const cachedComments = commentsCache.get(cacheKey)
          if (cachedComments && cachedComments.length > 0) {
            console.log(`getRoadmapComments - adding ${cachedComments.length} cached comments for node ${nodeKey}`)
            cachedComments.forEach(comment => {
              cachedCommentsWithNodeInfo.push({ comment, nodeKey, nodeName })
            })
          }
        }
      }
    }
    
    // Combine roadmap comments and node comments
    // allNodeComments now includes parentId information
    const allBackendComments: Array<{ comment: BackendCommentResponse; nodeKey?: string; nodeName?: string; parentId?: number }> = [
      ...roadmapComments.map(comment => ({ comment, nodeKey: undefined, nodeName: undefined, parentId: undefined })),
      ...allNodeComments
    ]
    
    console.log('getRoadmapComments - roadmapComments:', roadmapComments.length)
    console.log('getRoadmapComments - allBackendComments:', allBackendComments.length)
    console.log('getRoadmapComments - cachedCommentsWithNodeInfo:', cachedCommentsWithNodeInfo.length)
    
    // Map to frontend format with nodeKey and nodeName
    // Use mapBackendCommentToFrontend which already handles nested replies correctly
    // But we need to flatten to get all comments with parentId for buildReplies
    const flattenAllCommentsWithParent = (
      comments: BackendCommentResponse[], 
      parentId?: number,
      nodeKey?: string,
      nodeName?: string
    ): Array<{ comment: BackendCommentResponse; nodeKey?: string; nodeName?: string; parentId?: number }> => {
      const result: Array<{ comment: BackendCommentResponse; nodeKey?: string; nodeName?: string; parentId?: number }> = []
      comments.forEach(comment => {
        result.push({ comment, nodeKey, nodeName, parentId })
        // Recursively flatten nested replies
        if (comment.replies && comment.replies.length > 0) {
          result.push(...flattenAllCommentsWithParent(comment.replies, comment.id, nodeKey, nodeName))
        }
      })
      return result
    }
    
    // Flatten all comments to get parentId relationships for buildReplies
    const flattenedComments: Array<{ comment: BackendCommentResponse; nodeKey?: string; nodeName?: string; parentId?: number }> = []
    allBackendComments.forEach(({ comment, nodeKey, nodeName, parentId }) => {
      // Use parentId from allBackendComments if available, otherwise use undefined
      flattenedComments.push({ comment, nodeKey, nodeName, parentId })
      // Flatten nested replies with correct parentId
      if (comment.replies && comment.replies.length > 0) {
        const nestedReplies = flattenAllCommentsWithParent(comment.replies, comment.id, nodeKey, nodeName)
        flattenedComments.push(...nestedReplies)
      }
    })
    
    // Map all flattened comments with correct parentId
    const mappedComments = flattenedComments.map(({ comment, nodeKey, nodeName, parentId }) => {
      // Map without nested replies (we'll build them using buildReplies)
      const authorName = comment.user?.name || 'Unknown'
      const avatarUrl = comment.user?.avatar_url
        ? normalizeImageUrl(comment.user.avatar_url)
        : undefined
      return {
        id: comment.id,
        author: authorName,
        authorInitials: getInitials(authorName),
        avatarColor: getAvatarColor(authorName),
        avatarUrl,
        content: comment.content,
        timeAgo: formatRelativeTime(comment.created_at),
        createdAt: comment.created_at,
        parentId, // Set parentId correctly
        nodeKey,
        roadmapId,
        userId: comment.user?.id,
      }
    })
    
    // Also add cached comments (they're already in frontend format)
    cachedCommentsWithNodeInfo.forEach(({ comment, nodeKey, nodeName }) => {
      // Check if comment already exists (avoid duplicates)
      const exists = mappedComments.some(c => c.id === comment.id)
      if (!exists) {
        // Ensure avatarUrl is normalized if present
        const avatarUrl = comment.avatarUrl ? normalizeImageUrl(comment.avatarUrl) : undefined
        mappedComments.push({
          ...comment,
          avatarUrl,
          nodeKey,
          nodeName,
          timeAgo: formatRelativeTime(comment.createdAt), // Recalculate timeAgo
        })
      }
    })
    
    // Build nested structure
    const rootComments = mappedComments
      .filter(c => !c.parentId)
      .map(comment => ({
        ...comment,
        timeAgo: formatRelativeTime(comment.createdAt), // Recalculate timeAgo
        replies: buildReplies(comment.id, mappedComments),
      }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    
    return rootComments
  } catch (error) {
    console.error('Error fetching roadmap comments:', error)
    return []
  }
}

/**
 * Create a new comment
 * @param nodeKey - node_key from URL query parameter (null if commenting on roadmap)
 * @param roadmapId - roadmap_id from URL path
 * @param content - comment content
 * @param parentId - parent comment id for replies
 */
export async function createComment(
  nodeKey: string | null,
  roadmapId: number,
  content: string,
  parentId?: number
): Promise<Comment> {
  try {
    // Determine target type based on whether nodeKey is provided
    const isNodeComment = nodeKey !== null && nodeKey !== undefined && nodeKey !== 'roadmap'
    const targetType = isNodeComment ? 'NODE' : 'ROADMAP'
    
    const request: any = {
      content: content.trim(),
      target_type: targetType,
      // For NODE: target_id is null (backend will query from node_key)
      // For ROADMAP: target_id is roadmap_id
      target_id: isNodeComment ? null : roadmapId,
      reply_to_comment_id: parentId || null,
      node_key: isNodeComment ? nodeKey : null,
      roadmap_id: roadmapId,
    }
    
    // Remove null/undefined fields to avoid sending them
    if (request.target_id === null) {
      delete request.target_id
    }
    if (request.reply_to_comment_id === null) {
      delete request.reply_to_comment_id
    }
    if (request.node_key === null) {
      delete request.node_key
    }
    
    const backendComment = await createCommentApi(request)
    // If parentId is provided, this is a reply, so set parentId in the mapped comment
    const newComment = mapBackendCommentToFrontend(backendComment, nodeKey || undefined, roadmapId, parentId)
    
    // Update cache if nodeKey is provided
    if (nodeKey) {
      const cacheKey = `${roadmapId}_${nodeKey}`
      const cachedComments = commentsCache.get(cacheKey) || []
      // Check if comment already exists (avoid duplicates)
      const exists = cachedComments.some(c => c.id === newComment.id)
      if (!exists) {
        // If this is a reply, we should add it to the parent comment's replies, not as a root comment
        if (parentId) {
          // Find parent comment and add reply to it
          const updateCommentWithReply = (comments: Comment[]): Comment[] => {
            return comments.map(c => {
              if (c.id === parentId) {
                return {
                  ...c,
                  replies: [...(c.replies || []), newComment]
                }
              }
              if (c.replies) {
                return {
                  ...c,
                  replies: updateCommentWithReply(c.replies)
                }
              }
              return c
            })
          }
          const updatedComments = updateCommentWithReply(cachedComments)
          commentsCache.set(cacheKey, updatedComments)
        } else {
          // Root comment - add to beginning
          commentsCache.set(cacheKey, [newComment, ...cachedComments])
        }
        saveCommentsToStorage(commentsCache)
      }
    }
    
    return newComment
  } catch (error) {
    console.error('Error creating comment:', error)
    throw error
  }
}

/**
 * Update a comment
 */
export async function updateComment(
  nodeKey: string | null,
  roadmapId: number,
  commentId: number,
  content: string
): Promise<Comment> {
  try {
    const request = {
      content: content.trim(),
    }
    
    const backendComment = await updateCommentApi(commentId, request)
    const updatedComment = mapBackendCommentToFrontend(backendComment, nodeKey || undefined, roadmapId)
    
    // Update cache if nodeKey is provided
    if (nodeKey) {
      const cacheKey = `${roadmapId}_${nodeKey}`
      const cachedComments = commentsCache.get(cacheKey) || []
      const updateCommentRecursive = (comments: Comment[]): Comment[] => {
        return comments.map(c => {
          if (c.id === commentId) {
            return updatedComment
          }
          if (c.replies) {
            return {
              ...c,
              replies: updateCommentRecursive(c.replies)
            }
          }
          return c
        })
      }
      const updatedComments = updateCommentRecursive(cachedComments)
      commentsCache.set(cacheKey, updatedComments)
      saveCommentsToStorage(commentsCache)
    }
    
    return updatedComment
  } catch (error) {
    console.error('Error updating comment:', error)
    throw error
  }
}

/**
 * Delete a comment
 */
export async function deleteComment(
  nodeKey: string | null,
  roadmapId: number,
  commentId: number
): Promise<void> {
  try {
    await deleteCommentApi(commentId)
    
    // Update cache if nodeKey is provided
    if (nodeKey) {
      const cacheKey = `${roadmapId}_${nodeKey}`
      const cachedComments = commentsCache.get(cacheKey) || []
      // Remove comment and all its replies recursively
      const removeCommentRecursive = (comments: Comment[]): Comment[] => {
        return comments
          .filter(c => c.id !== commentId)
          .map(c => ({
            ...c,
            replies: c.replies ? removeCommentRecursive(c.replies) : undefined
          }))
      }
      const updatedComments = removeCommentRecursive(cachedComments)
      commentsCache.set(cacheKey, updatedComments)
      saveCommentsToStorage(commentsCache)
    }
  } catch (error) {
    console.error('Error deleting comment:', error)
    throw error
  }
}

/**
 * Check if comment belongs to current user
 */
export function isCurrentUserComment(comment: Comment): boolean {
  const user = getCurrentUser()
  return comment.userId === user.id || comment.author === user.name
}

/**
 * Get comment count for a node
 */
export async function getNodeCommentCount(
  nodeKey: string,
  roadmapId: number
): Promise<number> {
  try {
    const nodeId = await getNodeIdFromNodeKey(roadmapId, nodeKey)
    if (!nodeId) {
      return 0
    }
    return await getNodeCommentCountApi(roadmapId, nodeKey)
  } catch (error) {
    console.error('Error getting node comment count:', error)
    return 0
  }
}

/**
 * Get comment count for a roadmap
 */
export async function getRoadmapCommentCount(roadmapId: number): Promise<number> {
  try {
    return await getRoadmapCommentCountApi(roadmapId)
  } catch (error) {
    console.error('Error getting roadmap comment count:', error)
    return 0
  }
}

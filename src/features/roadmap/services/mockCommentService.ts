/**
 * Mock Comment Service
 * Provides fake data for node comments until backend API is ready
 */

export interface CommentReply {
  id: string
  userId: string
  userName: string
  avatar: string
  content: string
  createdAt: string // ISO 8601 format
  updatedAt?: string
}

export interface Comment {
  id: string
  userId: string
  userName: string
  avatar: string
  content: string
  createdAt: string // ISO 8601 format
  updatedAt?: string
  replies: CommentReply[]
}

export interface NodeComments {
  nodeKey: string
  comments: Comment[]
}

/**
 * Generate avatar initials from name
 */
function getAvatarInitials(name: string): string {
  const parts = name.trim().split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

/**
 * Generate avatar color based on user ID
 */
function getAvatarColor(userId: string): string {
  const colors = [
    '#3b82f6', // Blue
    '#10b981', // Green
    '#f59e0b', // Orange
    '#ef4444', // Red
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#06b6d4', // Cyan
    '#84cc16', // Lime
  ]
  const hash = userId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[hash % colors.length]
}

/**
 * Generate mock comments for a node
 * Creates deterministic but varied data for different nodes
 */
function getMockComments(nodeKey: string, nodeName?: string): Comment[] {
  const nodeNameLower = (nodeName || '').toLowerCase()
  
  // Sample user data
  const users = [
    { id: 'user-1', name: 'Nguyễn Văn A', avatar: 'NA' },
    { id: 'user-2', name: 'Trần Thị B', avatar: 'TB' },
    { id: 'user-3', name: 'Lê Văn C', avatar: 'LC' },
    { id: 'user-4', name: 'Phạm Thị D', avatar: 'PD' },
    { id: 'user-5', name: 'Hoàng Văn E', avatar: 'HE' },
    { id: 'user-6', name: 'Vũ Thị F', avatar: 'VF' },
  ]

  // Generate timestamps (recent comments)
  const now = new Date()
  const timestamps = [
    new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
    new Date(now.getTime() - 5 * 60 * 60 * 1000), // 5 hours ago
    new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
  ]

  // Sample comment contents based on node topic
  const commentTemplates: Record<string, string[]> = {
    python: [
      'Tôi đang học Python và thấy phần này rất hữu ích. Có ai có thể giải thích thêm về list comprehension không?',
      'Cảm ơn bạn đã chia sẻ! Tôi cũng đang gặp khó khăn với phần này.',
      'Có tài liệu nào hay về Python không? Mình mới bắt đầu học.',
    ],
    data: [
      'Pandas rất mạnh nhưng cũng khá phức tạp. Có tips nào để học hiệu quả không?',
      'Tôi đã dùng Pandas trong project và thấy nó rất tiện lợi cho data manipulation.',
      'Có ai biết cách optimize performance khi làm việc với dataset lớn không?',
    ],
    machine: [
      'Machine Learning là một chủ đề rất thú vị. Bạn nên bắt đầu từ đâu?',
      'Scikit-learn là thư viện tốt cho người mới bắt đầu. Rất dễ sử dụng!',
      'Có ai đã làm project ML thực tế chưa? Chia sẻ kinh nghiệm nhé!',
    ],
    visualization: [
      'Matplotlib và Seaborn là hai thư viện visualization phổ biến nhất. Nên học cái nào trước?',
      'Plotly tạo interactive charts rất đẹp. Đáng để thử!',
      'Data visualization là kỹ năng quan trọng trong data science.',
    ],
  }

  // Get comment templates based on node name
  let templates: string[] = []
  for (const [keyword, templateList] of Object.entries(commentTemplates)) {
    if (nodeNameLower.includes(keyword)) {
      templates = templateList
      break
    }
  }

  // Default templates
  if (templates.length === 0) {
    templates = [
      'Nội dung này rất hữu ích! Cảm ơn bạn đã chia sẻ.',
      'Tôi đang học về chủ đề này. Có ai có thể giải thích thêm không?',
      'Có tài liệu nào hay về chủ đề này không?',
      'Tôi đã thử và thấy rất hiệu quả. Recommend cho mọi người!',
    ]
  }

  // Generate comments
  const comments: Comment[] = []
  const hash = nodeKey.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const commentCount = 2 + (hash % 3) // 2-4 comments

  for (let i = 0; i < commentCount; i++) {
    const user = users[i % users.length]
    const template = templates[i % templates.length]
    const createdAt = timestamps[i % timestamps.length]
    
    // Generate replies (0-2 replies per comment)
    const replyCount = (hash + i) % 3
    const replies: CommentReply[] = []
    
    for (let j = 0; j < replyCount; j++) {
      const replyUser = users[(i + j + 1) % users.length]
      const replyCreatedAt = new Date(createdAt.getTime() + (j + 1) * 30 * 60 * 1000) // 30 minutes after comment
      
      replies.push({
        id: `reply-${nodeKey}-${i}-${j}`,
        userId: replyUser.id,
        userName: replyUser.name,
        avatar: replyUser.avatar,
        content: `Đồng ý với bạn! ${j === 0 ? 'Tôi cũng nghĩ vậy.' : 'Cảm ơn bạn đã chia sẻ thêm thông tin.'}`,
        createdAt: replyCreatedAt.toISOString(),
      })
    }

    comments.push({
      id: `comment-${nodeKey}-${i}`,
      userId: user.id,
      userName: user.name,
      avatar: user.avatar,
      content: template,
      createdAt: createdAt.toISOString(),
      replies,
    })
  }

  return comments
}

/**
 * Simulate API call to get comments for a node
 * Returns a promise that resolves with mock data
 */
export async function getNodeComments(nodeKey: string, nodeName?: string): Promise<Comment[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 400))

  return getMockComments(nodeKey, nodeName)
}

/**
 * Format timestamp to relative time (e.g., "2 hours ago", "3 days ago")
 */
export function formatRelativeTime(timestamp: string): string {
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

/**
 * Get avatar color for a user
 */
export function getCommentAvatarColor(userId: string): string {
  return getAvatarColor(userId)
}

/**
 * Get current mock user (simulating logged-in user)
 * In real app, this would come from auth context
 */
export function getCurrentMockUser(): { id: string; name: string; avatar: string } {
  return {
    id: 'current-user',
    name: 'Bạn',
    avatar: 'BN', // "Bạn" initials
  }
}

/**
 * Create a new comment for a node
 * Simulates API call to create comment
 */
export async function createNodeComment(
  nodeKey: string,
  content: string
): Promise<Comment> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300))

  const currentUser = getCurrentMockUser()
  const now = new Date()

  const newComment: Comment = {
    id: `comment-${nodeKey}-${Date.now()}`,
    userId: currentUser.id,
    userName: currentUser.name,
    avatar: getAvatarInitials(currentUser.name),
    content: content.trim(),
    createdAt: now.toISOString(),
    replies: [],
  }

  return newComment
}

/**
 * Create a reply to a comment
 * Simulates API call to create reply
 */
export async function createCommentReply(
  commentId: string,
  content: string
): Promise<CommentReply> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300))

  const currentUser = getCurrentMockUser()
  const now = new Date()

  const newReply: CommentReply = {
    id: `reply-${commentId}-${Date.now()}`,
    userId: currentUser.id,
    userName: currentUser.name,
    avatar: getAvatarInitials(currentUser.name),
    content: content.trim(),
    createdAt: now.toISOString(),
  }

  return newReply
}

/**
 * Update a comment
 * Simulates API call to update comment
 * Returns updated comment with new content and updatedAt timestamp
 */
export async function updateComment(
  commentId: string,
  content: string
): Promise<{ content: string; updatedAt: string }> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300))

  const now = new Date()

  return {
    content: content.trim(),
    updatedAt: now.toISOString(),
  }
}

/**
 * Delete a comment
 * Simulates API call to delete comment
 */
export async function deleteComment(commentId: string): Promise<void> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  // In real app, this would call API to delete
  // For mock, we just return success
  return Promise.resolve()
}

/**
 * Check if a comment belongs to current user
 */
export function isCurrentUserComment(userId: string): boolean {
  return userId === getCurrentMockUser().id
}




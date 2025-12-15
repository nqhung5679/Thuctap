/**
 * Mock Roadmap Comment Service
 * Provides fake data for roadmap-level comments until backend API is ready
 */

import type { Comment, CommentReply } from './mockCommentService'
import { createNodeComment } from './mockCommentService'

/**
 * Generate mock comments for a roadmap
 * Creates deterministic but varied data for different roadmaps
 */
function getMockRoadmapComments(roadmapId: number, roadmapName?: string): Comment[] {
  const roadmapNameLower = (roadmapName || '').toLowerCase()
  
  // Sample user data
  const users = [
    { id: 'user-1', name: 'Nguyễn Văn A', avatar: 'NA' },
    { id: 'user-2', name: 'Trần Thị B', avatar: 'TB' },
    { id: 'user-3', name: 'Lê Văn C', avatar: 'LC' },
    { id: 'user-4', name: 'Phạm Thị D', avatar: 'PD' },
    { id: 'user-5', name: 'Hoàng Văn E', avatar: 'HE' },
    { id: 'user-6', name: 'Vũ Thị F', avatar: 'VF' },
    { id: 'user-7', name: 'Đỗ Văn G', avatar: 'DG' },
    { id: 'user-8', name: 'Bùi Thị H', avatar: 'BH' },
  ]

  // Generate timestamps (recent comments)
  const now = new Date()
  const timestamps = [
    new Date(now.getTime() - 1 * 60 * 60 * 1000), // 1 hour ago
    new Date(now.getTime() - 3 * 60 * 60 * 1000), // 3 hours ago
    new Date(now.getTime() - 6 * 60 * 60 * 1000), // 6 hours ago
    new Date(now.getTime() - 12 * 60 * 60 * 1000), // 12 hours ago
    new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
  ]

  // Sample comment contents for roadmap-level discussions
  const commentTemplates: Record<string, string[]> = {
    python: [
      'Roadmap này rất chi tiết và dễ theo dõi. Cảm ơn tác giả đã chia sẻ!',
      'Tôi đang theo roadmap này và thấy rất hữu ích. Có ai đã hoàn thành chưa?',
      'Phần nào trong roadmap này là quan trọng nhất? Mình mới bắt đầu học Python.',
      'Có roadmap nào tương tự cho advanced Python không?',
      'Tôi đã học theo roadmap này và đạt được nhiều tiến bộ. Recommend cho mọi người!',
    ],
    data: [
      'Data Science là một lĩnh vực rất thú vị. Roadmap này giúp tôi định hướng rõ ràng hơn.',
      'Có ai đã làm project data science thực tế chưa? Chia sẻ kinh nghiệm nhé!',
      'Roadmap này cover đầy đủ các kỹ năng cần thiết cho data scientist.',
      'Tôi thấy phần machine learning trong roadmap này rất chi tiết.',
    ],
    machine: [
      'Machine Learning là tương lai. Roadmap này giúp tôi bắt đầu đúng hướng.',
      'Có ai biết nên học thêm gì sau khi hoàn thành roadmap này không?',
      'Tôi đang ở bước nào trong roadmap và thấy khá khó. Có tips nào không?',
    ],
  }

  // Get comment templates based on roadmap name
  let templates: string[] = []
  for (const [keyword, templateList] of Object.entries(commentTemplates)) {
    if (roadmapNameLower.includes(keyword)) {
      templates = templateList
      break
    }
  }

  // Default templates for general roadmaps
  if (templates.length === 0) {
    templates = [
      'Roadmap này rất hữu ích! Cảm ơn tác giả đã chia sẻ.',
      'Tôi đang theo roadmap này và thấy rất hiệu quả. Có ai cùng học không?',
      'Có tips nào để học theo roadmap hiệu quả nhất không?',
      'Roadmap này cover đầy đủ các kiến thức cần thiết.',
      'Tôi đã hoàn thành một phần roadmap và thấy rất hữu ích.',
      'Có roadmap nào nâng cao hơn không? Mình muốn học thêm.',
    ]
  }

  // Generate comments (more comments for roadmap-level)
  const comments: Comment[] = []
  const hash = roadmapId.toString().split('').reduce((acc, char) => acc + parseInt(char, 10), 0)
  const commentCount = 4 + (hash % 4) // 4-7 comments

  for (let i = 0; i < commentCount; i++) {
    const user = users[i % users.length]
    const template = templates[i % templates.length]
    const createdAt = timestamps[i % timestamps.length]
    
    // Generate replies (0-3 replies per comment for roadmap-level)
    const replyCount = (hash + i) % 4
    const replies: CommentReply[] = []
    
    for (let j = 0; j < replyCount; j++) {
      const replyUser = users[(i + j + 2) % users.length]
      const replyCreatedAt = new Date(createdAt.getTime() + (j + 1) * 45 * 60 * 1000) // 45 minutes after comment
      
      const replyTemplates = [
        'Đồng ý với bạn! Tôi cũng đang học theo roadmap này.',
        'Cảm ơn bạn đã chia sẻ. Tôi sẽ thử áp dụng.',
        'Tôi cũng gặp vấn đề tương tự. Có ai biết cách giải quyết không?',
        'Bạn đã học đến phần nào rồi? Mình đang ở bước đầu.',
      ]
      
      replies.push({
        id: `reply-roadmap-${roadmapId}-${i}-${j}`,
        userId: replyUser.id,
        userName: replyUser.name,
        avatar: replyUser.avatar,
        content: replyTemplates[j % replyTemplates.length],
        createdAt: replyCreatedAt.toISOString(),
      })
    }

    comments.push({
      id: `comment-roadmap-${roadmapId}-${i}`,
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
 * Simulate API call to get comments for a roadmap
 * Returns a promise that resolves with mock data
 */
export async function getRoadmapComments(roadmapId: number, roadmapName?: string): Promise<Comment[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 400))

  return getMockRoadmapComments(roadmapId, roadmapName)
}

/**
 * Create a new comment for a roadmap
 * Simulates API call to create comment
 */
export async function createRoadmapComment(
  roadmapId: number,
  content: string
): Promise<Comment> {
  // Use the same create function but with roadmap-specific ID
  const comment = await createNodeComment(`roadmap-${roadmapId}`, content)
  
  // Update ID to be roadmap-specific
  return {
    ...comment,
    id: `comment-roadmap-${roadmapId}-${Date.now()}`,
  }
}


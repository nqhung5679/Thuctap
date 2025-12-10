/**
 * Roadmap feature types
 * Based on API documentation
 */

// Category type
export interface Category {
  id: number
  name: string
  description?: string
}

// Tag type
export interface Tag {
  id: number
  name: string
}

// Roadmap type matching API response
// Backend returns: id, name, avatarUrl, createdAt, updatedAt, authorName, category, tags
export interface Roadmap {
  id: number
  name: string
  avatarUrl?: string // Backend field name
  createdAt?: string // Backend field name (ISO string)
  updatedAt?: string // Backend field name (ISO string)
  authorName?: string // Backend field name
  category: Category
  tags: Tag[]
  // Frontend convenience fields (mapped from backend)
  avatar_url?: string // Alias for avatarUrl
  created_at?: string // Alias for createdAt
  updated_at?: string // Alias for updatedAt
  author?: string // Alias for authorName
  icon?: string
  description?: string
}

// Pagination metadata
export interface PaginationMeta {
  total_records: number
  items_count: number
  per_page: number
  current_page: number
  total_pages: number
}

// API Error response
export interface ApiError {
  status: number
  code: string
  message: string
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean
  data: T | null
  error: ApiError | null
  meta?: {
    pagination: PaginationMeta
  } | null
}

// Roadmap list response
export type RoadmapListResponse = ApiResponse<Roadmap[]>

// Roadmap filters for API
export interface RoadmapFilters {
  keyword?: string
  tag?: string
  category?: string | number // Support both category name (string) and category ID (number)
  page?: number
  per_page?: number
}

// Roadmap Builder JSON Structure
export interface RoadmapNode {
  id: string
  x: number
  y: number
  title: string
  description?: string
  level: number
  parentId?: string
}

export interface RoadmapEdge {
  from: string
  to: string
}

export interface RoadmapJson {
  id: number
  name: string
  nodes: RoadmapNode[]
  edges: RoadmapEdge[]
}

// Roadmap View API Types
export interface RoadmapViewApiNode {
  node_key: string
  name: string
  description: string
  node_type: string
  position_x: number
  position_y: number
  parent_node_key: string | null
  data_json: Record<string, unknown> | null
}

export interface RoadmapViewApiEdge {
  edge_key: string
  source_node_key: string
  target_node_key: string
  source_handle: string | null
  target_handle: string | null
  edge_type: string
  data_json: Record<string, unknown> | null
}

export interface RoadmapViewApiData {
  id: number
  name: string
  description: string
  nodes: RoadmapViewApiNode[]
  edges: RoadmapViewApiEdge[]
}

export interface RoadmapViewApiErrorItem {
  status: number
  code: string
  message: string
}

export interface RoadmapViewApiSuccessResponse {
  success: true
  data: RoadmapViewApiData
  error: null
  meta: unknown
}

export interface RoadmapViewApiErrorResponse {
  success: false
  message: string
  errors: RoadmapViewApiErrorItem[]
  meta: unknown
}

export type RoadmapViewApiResponse =
  | RoadmapViewApiSuccessResponse
  | RoadmapViewApiErrorResponse

// Assessment Types
export interface AssessmentMetadata {
  duration: number // Thời gian làm bài (phút)
  questionCount: number // Số lượng câu hỏi
  questionTypes: string[] // Dạng câu hỏi (ví dụ: ['Multiple Choice', 'True/False'])
  difficulty?: string // Độ khó
  passingScore?: number // Điểm đạt
}

export interface AssessmentHistory {
  highestScore?: number // Điểm số cao nhất
  lastAttemptDate?: string // Ngày làm bài gần nhất
  attemptCount?: number // Số lần đã làm
}

export interface AssessmentInfo {
  id: number
  title: string // Tiêu đề bài kiểm tra
  metadata: AssessmentMetadata
  instructions: string[] // Hướng dẫn & Quy định
  importantNotes: string[] // Các lưu ý quan trọng
  history?: AssessmentHistory // Lịch sử (nếu có)
}

// Assessment Question Types
export type QuestionType = 
  | 'single_choice' // Single choice (radio button)
  | 'multiple_choice' // Multiple choice (checkbox)
  | 'true_false' // True/False (radio button)
  | 'fill_blank' // Fill in the blank (input)
  | 'essay' // Essay (textarea)

export interface QuestionOption {
  id: string
  text: string
  isCorrect?: boolean
}

export interface AssessmentQuestion {
  id: string
  questionNumber: number
  type: QuestionType
  question: string
  options?: QuestionOption[] // Cho multiple choice và true/false
  correctAnswer?: string | string[] // Đáp án đúng (cho fill blank hoặc essay)
  points: number // Điểm số của câu hỏi
  explanation?: string // Giải thích đáp án (sau khi nộp bài)
}

export interface AssessmentAnswer {
  questionId: string
  answer: string | string[] // Câu trả lời của người dùng
  isCorrect?: boolean // Được set sau khi chấm bài
}

export interface AssessmentSession {
  assessmentId: number
  questions: AssessmentQuestion[]
  answers: AssessmentAnswer[]
  startTime: Date
  endTime?: Date
  timeRemaining: number // Thời gian còn lại (giây)
  currentQuestionIndex: number
}

export interface AssessmentResult {
  assessmentId: number
  score: number
  totalPoints: number
  percentage: number
  passed: boolean
  timeSpent: number // Thời gian làm bài (giây)
  answers: AssessmentAnswer[]
  completedAt: Date
}

// API Response Types for Assessment Overview
export interface AssessmentOverviewApiAssessment {
  id: number
  name: string
  description: string
  assessment_type: string
  duration: number // Thời gian làm bài (phút)
  max_score: number
  passed_score: number
}

export interface AssessmentOverviewApiStats {
  total_sessions: number
  pass_rate: number
}

export interface AssessmentOverviewApiData {
  assessment: AssessmentOverviewApiAssessment
  questions_count: number
  stats: AssessmentOverviewApiStats
}

export interface AssessmentOverviewApiResponse {
  success: true
  data: AssessmentOverviewApiData
  error: string | null
}


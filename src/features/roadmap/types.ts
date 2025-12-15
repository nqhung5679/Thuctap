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
  assessmentOverview?: AssessmentOverviewApiData | null // Assessment overview from backend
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
  description?: string // Mô tả bài kiểm tra (từ API)
  type?: string // Loại bài kiểm tra (QUIZ, EXAM, etc.) từ API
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
// Matches BE AssessmentOverviewResponse structure
export interface AssessmentOverviewApiAssessment {
  id: number
  name: string
  description: string
  type: string // BE returns 'type' not 'assessment_type'
  duration: string | number // BE returns as string, but can be number
  score: number // BE returns 'score' (max_score)
  passedScore: number // BE returns 'passedScore' (camelCase)
}

export interface AssessmentOverviewApiStats {
  totalSessions: number // BE returns 'totalSessions' (camelCase)
  pass_rate?: number // Optional, BE doesn't return this yet
}

export interface AssessmentOverviewApiData {
  assessment: AssessmentOverviewApiAssessment
  questionCount: number // BE returns 'questionCount' (camelCase)
  stats: AssessmentOverviewApiStats
}

export interface AssessmentOverviewApiResponse {
  success: true
  data: AssessmentOverviewApiData
  error: string | null
}

// ============================================
// Session API Types - Request & Response
// ============================================

/**
 * API 1: POST /api/sessions/start
 * Request: Bắt đầu phiên làm bài
 */
export interface SessionStartRequest {
  assessment_id: number
}

export interface SessionStartResponseData {
  id: number
  assessment_id: number
  user_id: number
  session_key: string
  time_limit_minutes: number
  started_at: string // ISO 8601 format: "2025-12-09T08:00:00Z"
  remaining_seconds?: number // Thời gian còn lại tính từ backend
}

export interface SessionStartApiResponse {
  success: boolean
  message?: string
  data: SessionStartResponseData
  error: string | null
}

/**
 * API 2: GET /api/sessions/{session_key}
 * Response: Lấy danh sách câu hỏi cho phiên làm bài
 */
export interface SessionQuestionOption {
  key: string // "A", "B", "C", "D" hoặc "true", "false"
  text: string
}

export interface SessionQuestionUserAnswer {
  selected_key?: string // Cho single_choice, true_false
  selected_keys?: string[] // Cho multiple_choice
  text?: string // Cho fill_blank, essay
}

export interface SessionQuestionItem {
  id: number
  question_text: string
  question_type: string // "multiple_choice" | "single_choice" | "true_false" | "fill_blank" | "essay"
  score_points: number
  user_answer_json: SessionQuestionUserAnswer | null // null nếu chưa trả lời
  options?: SessionQuestionOption[] // undefined cho fill_blank và essay
}

export interface SessionDetailResponseData {
  session_id: number
  status: string // "in_progress" | "completed" | "expired"
  assessment_title: string
  questions: SessionQuestionItem[]
}

export interface SessionDetailApiResponse {
  success: boolean
  data: SessionDetailResponseData
  error: string | null
}

/**
 * API 3: POST /api/sessions/{session_key}/submit
 * Request: Nộp bài & chấm điểm
 */
export interface SubmitAnswerUserAnswer {
  type: string // "multiple_choice" | "single_choice" | "true_false" | "fill_blank" | "essay"
  selected_key?: string
  selected_keys?: string[]
  text?: string
}

export interface SubmitAnswerItem {
  question_id: number
  user_answer: SubmitAnswerUserAnswer
}

export interface SubmitAssessmentRequest {
  time_taken: number // seconds
  answers: SubmitAnswerItem[]
}

export interface SubmitAssessmentResponseData {
  session_id: number
  submitted_at: string // ISO 8601 format
  time_taken: number // seconds
  status: string // "completed"
  final_result: {
    final_score: number
    max_score: number
  }
}

export interface SubmitAssessmentApiResponse {
  success: boolean
  message: string
  data: SubmitAssessmentResponseData
  error: string | null
}

/**
 * API 4: GET /api/sessions/history
 * Response: Lấy lịch sử các session (có phân trang)
 */
export interface SessionHistoryItem {
  session_id: number
  assessment_id: number
  assessment_title: string
  user_id: number
  score: number | null
  max_score: number
  status: string // "completed" | "in_progress" | "expired"
  time_taken: number | null // seconds
  time_limit_minutes: number
  started_at: string // ISO 8601 format
  submitted_at: string | null // ISO 8601 format, null nếu chưa nộp
}

export interface SessionHistoryPagination {
  total_records: number
  items_count: number
  per_page: number
  current_page: number
  total_pages: number
}

export interface SessionHistoryApiResponse {
  success: boolean
  data: SessionHistoryItem[]
  error: string | null
  meta: {
    pagination: SessionHistoryPagination
  }
}

/**
 * API 5: GET /api/sessions/history/{session_id}
 * Response: Chi tiết 1 session trong lịch sử (Review Mode)
 */
export interface UserAnswerReview {
  id: number
  questionId: number
  userAnswerJson: SessionQuestionUserAnswer
  isCorrectCalculated: boolean
  scoreEarned: number
  correctAnswerJson: SessionQuestionUserAnswer
  explanation: string | null
  gradedById: number | null
}

export interface SessionHistoryDetailResponseData {
  sessionId: number
  assessmentId: number
  assessmentName: string
  userId: number
  finalScore: number
  maxScore: number
  status: string
  timeTaken: number
  timeLimitMinutes: number
  startedAt: string
  submittedAt: string
  userAnswers: UserAnswerReview[]
}

export interface SessionHistoryDetailApiResponse {
  success: boolean
  data: SessionHistoryDetailResponseData
  error: string | null
}


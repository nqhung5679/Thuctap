export interface Category {
  id: number
  name: string
  description?: string
}

export interface Tag {
  id: number
  name: string
}

export interface Roadmap {
  id: number
  name: string
  avatarUrl?: string
  createdAt?: string
  updatedAt?: string
  authorName?: string
  category: Category
  tags: Tag[]
  avatar_url?: string
  created_at?: string
  updated_at?: string
  author?: string
  icon?: string
  description?: string
}

export interface PaginationMeta {
  total_records: number
  items_count: number
  per_page: number
  current_page: number
  total_pages: number
}

export interface ApiError {
  status: number
  code: string
  message: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T | null
  error: ApiError | null
  meta?: {
    pagination: PaginationMeta
  } | null
}

export type RoadmapListResponse = ApiResponse<Roadmap[]>

export interface RoadmapFilters {
  keyword?: string
  tag?: string
  category?: string | number
  page?: number
  per_page?: number
}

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

export interface ResourceResponse {
  id: number
  name: string
  resource_type: string
  resource_url: string
  created_at?: string
  updated_at?: string
}

export interface RoadmapLink {
  id: number
  name: string
}

export interface RoadmapViewApiNode {
  node_key: string
  name: string
  description: string
  node_type: string
  position_x: number
  position_y: number
  parent_node_key: string | null
  data_json: Record<string, unknown> | null
  roadmap_link?: RoadmapLink | null
  assessmentOverview?: AssessmentOverviewApiData | null
  resources?: ResourceResponse[]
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

export interface AssessmentMetadata {
  duration: number
  questionCount: number
  questionTypes: string[]
  difficulty?: string
  passingScore?: number
}

export interface AssessmentHistory {
  highestScore?: number
  lastAttemptDate?: string
  attemptCount?: number
}

export interface AssessmentInfo {
  id: number
  title: string
  description?: string
  type?: string
  metadata: AssessmentMetadata
  instructions: string[]
  importantNotes: string[]
  history?: AssessmentHistory
}

export type QuestionType = 
  | 'single_choice'
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'essay'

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
  options?: QuestionOption[]
  correctAnswer?: string | string[]
  points: number
  explanation?: string
}

export interface AssessmentAnswer {
  questionId: string
  answer: string | string[]
  isCorrect?: boolean
}

export interface AssessmentSession {
  assessmentId: number
  questions: AssessmentQuestion[]
  answers: AssessmentAnswer[]
  startTime: Date
  endTime?: Date
  timeRemaining: number
  currentQuestionIndex: number
}

export interface AssessmentResult {
  assessmentId: number
  score: number
  totalPoints: number
  percentage: number
  passed: boolean
  timeSpent: number
  answers: AssessmentAnswer[]
  completedAt: Date
}

export interface AssessmentOverviewApiAssessment {
  id: number
  name: string
  description: string
  type: string
  duration: string | number
  score: number
  passedScore: number
}

export interface AssessmentOverviewApiStats {
  totalSessions: number
  pass_rate?: number
}

export interface AssessmentOverviewApiData {
  assessment: AssessmentOverviewApiAssessment
  questionCount: number
  stats: AssessmentOverviewApiStats
}

export interface AssessmentOverviewApiResponse {
  success: true
  data: AssessmentOverviewApiData
  error: string | null
}

export interface SessionStartRequest {
  assessment_id: number
}

export interface SessionStartResponseData {
  id: number
  assessment_id: number
  assessment_name?: string
  user_id: number
  session_key: string
  time_limit_minutes: number
  started_at: string
  remaining_seconds?: number
}

export interface SessionStartApiResponse {
  success: boolean
  message?: string
  data: SessionStartResponseData
  error: string | null
}

export interface SessionQuestionOption {
  key: string
  text: string
}

export interface SessionQuestionUserAnswer {
  selected_key?: string
  selected_keys?: string[]
  text?: string
}

export interface SessionQuestionItem {
  id: number
  question_text: string
  question_type: string
  score_points: number
  user_answer_json: SessionQuestionUserAnswer | null
  options?: SessionQuestionOption[]
}

export interface SessionDetailResponseData {
  session_id: number
  status: string
  assessment_title: string
  questions: SessionQuestionItem[]
}

export interface SessionDetailApiResponse {
  success: boolean
  data: SessionDetailResponseData
  error: string | null
}

export interface SubmitAnswerUserAnswer {
  type: string
  selected_key?: string
  selected_keys?: string[]
  text?: string
}

export interface SubmitAnswerItem {
  question_id: number
  user_answer: SubmitAnswerUserAnswer
}

export interface SubmitAssessmentRequest {
  time_taken: number
  answers: SubmitAnswerItem[]
}

export interface SubmitAssessmentResponseData {
  session_id: number
  submitted_at: string
  time_taken: number
  status: string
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

export interface SessionHistoryItem {
  session_id: number
  assessment_id: number
  assessment_title: string
  user_id: number
  score: number | null
  max_score: number
  status: string
  time_taken: number | null
  time_limit_minutes: number
  started_at: string
  submitted_at: string | null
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

// Comment types
export type CommentTargetType = 'ROADMAP' | 'NODE'
export type CommentSortType = 'NEWEST' | 'OLDEST' | 'POPULAR'

export interface CommentUserSummary {
  id: number
  name: string
  avatar_url?: string
}

export interface CommentResponse {
  id: number
  content: string
  status: string
  created_at: string
  updated_at: string
  user: CommentUserSummary
  reply_to_user?: CommentUserSummary
  replies?: CommentResponse[]
}

export interface CreateCommentRequest {
  content: string
  target_type: CommentTargetType
  target_id?: number
  reply_to_comment_id?: number
  node_key?: string
  roadmap_id?: number
}

export interface UpdateCommentRequest {
  content: string
}

/**
 * Session API Service
 * 
 * Mock API Service Layer cho module Session/Assessment
 * 
 * Pattern: Sử dụng flag USE_MOCK_API để switch giữa mock và real API
 * - Khi USE_MOCK_API = true: Trả về fake data với simulated latency
 * - Khi USE_MOCK_API = false: Gọi API thật qua fetch/axios
 * 
 * Để test error cases, sửa các hàm generateFake* để throw error hoặc return error response
 */

import { get, post } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import type {
  SessionStartRequest,
  SessionStartApiResponse,
  SessionDetailApiResponse,
  SubmitAssessmentRequest,
  SubmitAssessmentApiResponse,
  SessionHistoryApiResponse,
  SessionHistoryDetailApiResponse,
} from '../types'

// ============================================
// Configuration: Mock API Flag
// ============================================
/**
 * Flag để switch giữa Mock API và Real API
 * 
 * Cách sử dụng:
 * 1. Development: Set USE_MOCK_API = true (hoặc từ env: import.meta.env.VITE_USE_MOCK_API === 'true')
 * 2. Production: Set USE_MOCK_API = false để gọi API thật
 * 
 * Hoặc có thể set từ .env file:
 * VITE_USE_MOCK_API=true
 */
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true' || true // Default: true (mock mode)

// ============================================
// Helper: Simulate Network Latency
// ============================================
/**
 * Simulate network delay để test loading states
 * 
 * @param ms - Delay time in milliseconds (default: 500-1000ms random)
 * @returns Promise that resolves after delay
 */
const simulateLatency = (ms: number = Math.random() * 500 + 500): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// ============================================
// Mock Data Generators
// ============================================

/**
 * Generate fake session start response
 * 
 * Để test error case:
 * - Throw error: throw new Error('Failed to start session')
 * - Return error response: return { success: false, message: '...', data: null, error: '...' }
 */
function generateFakeSessionStart(assessmentId: number): SessionStartApiResponse {
  const sessionId = 100 + assessmentId
  const timestamp = Date.now()
  const randomToken = Math.random().toString(36).substring(2, 15).toUpperCase()
  const sessionKey = `SESSION_${assessmentId}_${timestamp}_${randomToken}`

  return {
    success: true,
    message: 'Session started successfully',
    data: {
      id: sessionId,
      assessment_id: assessmentId,
      user_id: 12345,
      session_key: sessionKey,
      time_limit_minutes: 30,
      started_at: new Date().toISOString(),
    },
    error: null,
  }
}

/**
 * Generate fake session questions
 * 
 * Để test error case:
 * - Throw error: throw new Error('Session not found')
 * - Return error response: return { success: false, data: null, error: 'Session expired' }
 */
function generateFakeSessionQuestions(
  sessionKey: string,
  assessmentTitle?: string
): SessionDetailApiResponse {
  // Extract session ID from session key (fake logic)
  const sessionIdMatch = sessionKey.match(/SESSION_(\d+)_/)
  const sessionId = sessionIdMatch && sessionIdMatch[1] ? parseInt(sessionIdMatch[1], 10) + 100 : 101

  const questions = [
    {
      id: 201,
      question_text: 'React là gì?',
      question_type: 'single_choice',
      score_points: 5,
      user_answer_json: null,
      options: [
        { key: 'A', text: 'Một framework JavaScript' },
        { key: 'B', text: 'Một thư viện JavaScript' },
        { key: 'C', text: 'Một ngôn ngữ lập trình' },
        { key: 'D', text: 'Một database' },
      ],
    },
    {
      id: 202,
      question_text: 'Chọn các tính năng của React (có thể chọn nhiều):',
      question_type: 'multiple_choice',
      score_points: 10,
      user_answer_json: null,
      options: [
        { key: 'A', text: 'Virtual DOM' },
        { key: 'B', text: 'Component-based' },
        { key: 'C', text: 'Server-side rendering' },
        { key: 'D', text: 'Two-way data binding' },
      ],
    },
    {
      id: 203,
      question_text: 'React chỉ có thể được sử dụng với JavaScript.',
      question_type: 'true_false',
      score_points: 5,
      user_answer_json: null,
      options: [
        { key: 'true', text: 'Đúng' },
        { key: 'false', text: 'Sai' },
      ],
    },
    {
      id: 204,
      question_text: 'React được phát triển bởi _____',
      question_type: 'fill_blank',
      score_points: 5,
      user_answer_json: null,
      options: undefined,
    },
    {
      id: 205,
      question_text: 'Giải thích ngắn gọn về Virtual DOM trong React.',
      question_type: 'essay',
      score_points: 10,
      user_answer_json: null,
      options: undefined,
    },
  ]

  return {
    success: true,
    data: {
      session_id: sessionId,
      status: 'in_progress',
      assessment_title: assessmentTitle || 'Bài Quiz HTML Cơ Bản',
      questions,
    },
    error: null,
  }
}

/**
 * Generate fake submit response
 * 
 * Để test error case:
 * - Throw error: throw new Error('Submission failed')
 * - Return error response: return { success: false, message: '...', data: null, error: '...' }
 */
function generateFakeSubmitResponse(
  sessionKey: string,
  request: SubmitAssessmentRequest
): SubmitAssessmentApiResponse {
  const sessionIdMatch = sessionKey.match(/SESSION_(\d+)_/)
  const sessionId = sessionIdMatch && sessionIdMatch[1] ? parseInt(sessionIdMatch[1], 10) + 100 : 101

  // Mapping đáp án đúng cho từng câu hỏi (dựa trên question_id từ mock data)
  // Câu 201: Đáp án đúng là 'B'
  // Câu 202: Đáp án đúng là ['A', 'B', 'C']
  // Câu 203: Đáp án đúng là 'false'
  // Câu 204: Đáp án đúng là 'Facebook'
  // Câu 205: Đáp án đúng là text có chứa 'Virtual DOM'
  const correctAnswers: Record<number, { type: string; correct: any }> = {
    201: { type: 'single_choice', correct: 'B' },
    202: { type: 'multiple_choice', correct: ['A', 'B', 'C'] },
    203: { type: 'true_false', correct: 'false' },
    204: { type: 'fill_blank', correct: 'Facebook' },
    205: { type: 'essay', correct: 'Virtual DOM' }, // Đúng nếu text chứa 'Virtual DOM'
  }
  
  // Điểm tối đa cho từng câu hỏi (từ mock data)
  const questionPoints: Record<number, number> = {
    201: 5,
    202: 10,
    203: 5,
    204: 5,
    205: 10,
  }
  
  let finalScore = 0
  let maxScore = 0
  
  request.answers.forEach((answerItem) => {
    const questionId = answerItem.question_id
    const userAnswer = answerItem.user_answer
    const correctAnswer = correctAnswers[questionId]
    const points = questionPoints[questionId] || 10
    
    maxScore += points
    
    if (!correctAnswer) {
      // Nếu không có đáp án đúng trong mapping, mặc định là sai
      return
    }
    
    let isCorrect = false
    
    if (userAnswer.type === 'single_choice' || userAnswer.type === 'true_false') {
      isCorrect = userAnswer.selected_key === correctAnswer.correct
    } else if (userAnswer.type === 'multiple_choice') {
      const userKeys = userAnswer.selected_keys || []
      const correctKeys = correctAnswer.correct as string[]
      // So sánh mảng: đúng nếu giống hệt
      isCorrect = userKeys.length === correctKeys.length && 
                  userKeys.every(key => correctKeys.includes(key)) &&
                  correctKeys.every(key => userKeys.includes(key))
    } else if (userAnswer.type === 'fill_blank') {
      const userText = (userAnswer.text || '').trim().toLowerCase()
      const correctText = (correctAnswer.correct as string).trim().toLowerCase()
      isCorrect = userText === correctText
    } else if (userAnswer.type === 'essay') {
      // Đối với essay, đúng nếu text chứa keyword
      const userText = (userAnswer.text || '').toLowerCase()
      const keyword = (correctAnswer.correct as string).toLowerCase()
      isCorrect = userText.includes(keyword)
    }
    
    if (isCorrect) {
      finalScore += points
    }
  })

  return {
    success: true,
    message: 'Bài kiểm tra đã được nộp thành công và hoàn tất chấm điểm.',
    data: {
      session_id: sessionId,
      submitted_at: new Date().toISOString(),
      time_taken: request.time_taken,
      status: 'completed',
      final_result: {
        final_score: finalScore,
        max_score: maxScore,
      },
    },
    error: null,
  }
}

/**
 * Generate fake session history
 * 
 * Để test error case:
 * - Throw error: throw new Error('Failed to fetch history')
 * - Return error response: return { success: false, data: [], error: '...', meta: {...} }
 */
function generateFakeSessionHistory(
  assessmentId?: number,
  page: number = 1,
  perPage: number = 10
): SessionHistoryApiResponse {
  const allSessions = [
    {
      session_id: 101,
      assessment_id: 1,
      assessment_title: 'Bài Quiz HTML Cơ Bản',
      user_id: 12345,
      score: 85,
      max_score: 100,
      status: 'completed',
      time_taken: 1545,
      time_limit_minutes: 30,
      started_at: '2025-12-10T18:00:00.000Z',
      submitted_at: '2025-12-10T18:25:45.000Z',
    },
    {
      session_id: 102,
      assessment_id: 1,
      assessment_title: 'Bài Quiz HTML Cơ Bản',
      user_id: 12345,
      score: 70,
      max_score: 100,
      status: 'completed',
      time_taken: 1200,
      time_limit_minutes: 30,
      started_at: '2025-12-09T10:00:00.000Z',
      submitted_at: '2025-12-09T10:20:00.000Z',
    },
    {
      session_id: 103,
      assessment_id: 2,
      assessment_title: 'Bài Quiz CSS Nâng Cao',
      user_id: 12345,
      score: null,
      max_score: 100,
      status: 'in_progress',
      time_taken: null,
      time_limit_minutes: 45,
      started_at: '2025-12-10T19:00:00.000Z',
      submitted_at: null,
    },
    {
      session_id: 104,
      assessment_id: 1,
      assessment_title: 'Bài Quiz HTML Cơ Bản',
      user_id: 12345,
      score: 90,
      max_score: 100,
      status: 'completed',
      time_taken: 1800,
      time_limit_minutes: 30,
      started_at: '2025-12-08T14:00:00.000Z',
      submitted_at: '2025-12-08T14:30:00.000Z',
    },
  ]

  // Filter by assessment_id if provided
  let filteredSessions = allSessions
  if (assessmentId) {
    filteredSessions = allSessions.filter((s) => s.assessment_id === assessmentId)
  }

  // Pagination
  const totalRecords = filteredSessions.length
  const startIndex = (page - 1) * perPage
  const endIndex = startIndex + perPage
  const paginatedSessions = filteredSessions.slice(startIndex, endIndex)
  const totalPages = Math.ceil(totalRecords / perPage)

  return {
    success: true,
    data: paginatedSessions,
    error: null,
    meta: {
      pagination: {
        total_records: totalRecords,
        items_count: paginatedSessions.length,
        per_page: perPage,
        current_page: page,
        total_pages: totalPages,
      },
    },
  }
}

/**
 * Generate fake session history detail
 * 
 * Để test error case:
 * - Throw error: throw new Error('Session not found')
 * - Return error response: return { success: false, data: null, error: 'Session not found' }
 */
function generateFakeSessionHistoryDetail(
  sessionId: number
): SessionHistoryDetailApiResponse {
  // Mock data với userAnswers cho review mode
  const sessions: Record<number, SessionHistoryDetailApiResponse['data']> = {
    101: {
      sessionId: 101,
      assessmentId: 1,
      assessmentName: 'Bài Quiz HTML Cơ Bản',
      userId: 12345,
      finalScore: 25,
      maxScore: 35,
      status: 'completed',
      timeTaken: 1545,
      timeLimitMinutes: 30,
      startedAt: '2025-12-10T18:00:00.000Z',
      submittedAt: '2025-12-10T18:25:45.000Z',
      userAnswers: [
        {
          id: 1,
          questionId: 201,
          userAnswerJson: { selected_key: 'B' },
          isCorrectCalculated: true,
          scoreEarned: 5,
          correctAnswerJson: { selected_key: 'B' },
          explanation: 'React là một thư viện JavaScript được phát triển bởi Facebook để xây dựng giao diện người dùng.',
          gradedById: null,
        },
        {
          id: 2,
          questionId: 202,
          userAnswerJson: { selected_keys: ['A', 'B'] },
          isCorrectCalculated: true,
          scoreEarned: 10,
          correctAnswerJson: { selected_keys: ['A', 'B', 'C'] },
          explanation: 'React có Virtual DOM, Component-based architecture, và hỗ trợ Server-side rendering. Two-way data binding là tính năng của Angular, không phải React.',
          gradedById: null,
        },
        {
          id: 3,
          questionId: 203,
          userAnswerJson: { selected_key: 'false' },
          isCorrectCalculated: true,
          scoreEarned: 5,
          correctAnswerJson: { selected_key: 'false' },
          explanation: 'React có thể được sử dụng với TypeScript, không chỉ JavaScript.',
          gradedById: null,
        },
        {
          id: 4,
          questionId: 204,
          userAnswerJson: { text: 'Facebook' },
          isCorrectCalculated: true,
          scoreEarned: 5,
          correctAnswerJson: { text: 'Facebook' },
          explanation: 'React được phát triển bởi Facebook (nay là Meta).',
          gradedById: null,
        },
        {
          id: 5,
          questionId: 205,
          userAnswerJson: { text: 'Virtual DOM là một bản sao của DOM thật, giúp React tối ưu hóa việc cập nhật UI.' },
          isCorrectCalculated: true,
          scoreEarned: 10,
          correctAnswerJson: { text: 'Virtual DOM là một bản sao của DOM thật, giúp React tối ưu hóa việc cập nhật UI.' },
          explanation: 'Virtual DOM cho phép React so sánh và chỉ cập nhật những phần thay đổi, giúp tăng hiệu suất.',
          gradedById: null,
        },
      ],
    },
    102: {
      sessionId: 102,
      assessmentId: 1,
      assessmentName: 'Bài Quiz HTML Cơ Bản',
      userId: 12345,
      finalScore: 20,
      maxScore: 35,
      status: 'completed',
      timeTaken: 1200,
      timeLimitMinutes: 30,
      startedAt: '2025-12-09T10:00:00.000Z',
      submittedAt: '2025-12-09T10:20:00.000Z',
      userAnswers: [
        {
          id: 1,
          questionId: 201,
          userAnswerJson: { selected_key: 'A' },
          isCorrectCalculated: false,
          scoreEarned: 0,
          correctAnswerJson: { selected_key: 'B' },
          explanation: 'React là một thư viện JavaScript, không phải framework.',
          gradedById: null,
        },
        {
          id: 2,
          questionId: 202,
          userAnswerJson: { selected_keys: ['A', 'B'] },
          isCorrectCalculated: true,
          scoreEarned: 10,
          correctAnswerJson: { selected_keys: ['A', 'B', 'C'] },
          explanation: 'Bạn đã chọn đúng 2/3 đáp án. React cũng hỗ trợ Server-side rendering.',
          gradedById: null,
        },
        {
          id: 3,
          questionId: 203,
          userAnswerJson: { selected_key: 'true' },
          isCorrectCalculated: false,
          scoreEarned: 0,
          correctAnswerJson: { selected_key: 'false' },
          explanation: 'React có thể được sử dụng với TypeScript.',
          gradedById: null,
        },
        {
          id: 4,
          questionId: 204,
          userAnswerJson: { text: 'Google' },
          isCorrectCalculated: false,
          scoreEarned: 0,
          correctAnswerJson: { text: 'Facebook' },
          explanation: 'React được phát triển bởi Facebook.',
          gradedById: null,
        },
        {
          id: 5,
          questionId: 205,
          userAnswerJson: { text: 'Virtual DOM là DOM ảo' },
          isCorrectCalculated: true,
          scoreEarned: 10,
          correctAnswerJson: { text: 'Virtual DOM là một bản sao của DOM thật, giúp React tối ưu hóa việc cập nhật UI.' },
          explanation: 'Câu trả lời của bạn đúng nhưng có thể chi tiết hơn.',
          gradedById: null,
        },
      ],
    },
  }

  const session = sessions[sessionId] || {
    sessionId: sessionId,
    assessmentId: 1,
    assessmentName: 'Bài Quiz HTML Cơ Bản',
    userId: 12345,
    finalScore: 0,
    maxScore: 35,
    status: 'completed',
    timeTaken: 0,
    timeLimitMinutes: 30,
    startedAt: new Date().toISOString(),
    submittedAt: new Date().toISOString(),
    userAnswers: [],
  }

  return {
    success: true,
    data: session,
    error: null,
  }
}

// ============================================
// API Service Functions
// ============================================

/**
 * API 1: Start Assessment Session
 * POST /api/sessions/start
 * 
 * Bắt đầu phiên làm bài
 * 
 * @param request - SessionStartRequest với assessment_id
 * @returns SessionStartApiResponse với session_key và thông tin session
 */
export async function startSession(
  request: SessionStartRequest
): Promise<SessionStartApiResponse> {
  if (USE_MOCK_API) {
    // Mock API: Simulate network delay và trả về fake data
    await simulateLatency()
    return generateFakeSessionStart(request.assessment_id)
  }

  // Real API: Gọi API thật
  try {
    const response = await post<SessionStartApiResponse>(
      API_ENDPOINTS.ASSESSMENT.START_SESSION,
      request
    )
    return response
  } catch (error) {
    console.error('Error starting session:', error)
    throw error
  }
}

/**
 * API 2: Get Session Details and Questions
 * GET /api/sessions/{session_key}
 * 
 * Lấy danh sách câu hỏi cho phiên làm bài
 * 
 * @param sessionKey - Session key từ startSession response
 * @param assessmentTitle - Optional: Assessment title để hiển thị
 * @returns SessionDetailApiResponse với questions array
 */
export async function getSessionDetails(
  sessionKey: string,
  assessmentTitle?: string
): Promise<SessionDetailApiResponse> {
  if (USE_MOCK_API) {
    // Mock API: Simulate network delay và trả về fake data
    await simulateLatency()
    return generateFakeSessionQuestions(sessionKey, assessmentTitle)
  }

  // Real API: Gọi API thật
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.GET_SESSION.replace(
      ':session_key',
      sessionKey
    )
    const response = await get<SessionDetailApiResponse>(endpoint)
    return response
  } catch (error) {
    console.error('Error fetching session details:', error)
    throw error
  }
}

/**
 * API 3: Submit Assessment
 * POST /api/sessions/{session_key}/submit
 * 
 * Nộp bài & chấm điểm
 * 
 * @param sessionKey - Session key
 * @param request - SubmitAssessmentRequest với time_taken và answers
 * @returns SubmitAssessmentApiResponse với final_result
 */
export async function submitAssessment(
  sessionKey: string,
  request: SubmitAssessmentRequest
): Promise<SubmitAssessmentApiResponse> {
  if (USE_MOCK_API) {
    // Mock API: Simulate processing time (longer than other APIs)
    await simulateLatency(1000) // 1 second for processing
    return generateFakeSubmitResponse(sessionKey, request)
  }

  // Real API: Gọi API thật
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.SUBMIT_SESSION.replace(
      ':session_key',
      sessionKey
    )
    const response = await post<SubmitAssessmentApiResponse>(endpoint, request)
    return response
  } catch (error) {
    console.error('Error submitting assessment:', error)
    throw error
  }
}

/**
 * API 4: Get Session History
 * GET /api/sessions/history?assessment_id={id}&page={page}&per_page={per_page}
 * 
 * Lấy lịch sử các session (có phân trang)
 * 
 * @param assessmentId - Optional: Filter by assessment ID
 * @param page - Page number (default: 1)
 * @param perPage - Items per page (default: 10)
 * @returns SessionHistoryApiResponse với pagination metadata
 */
export async function getSessionHistory(
  assessmentId?: number,
  page: number = 1,
  perPage: number = 10
): Promise<SessionHistoryApiResponse> {
  if (USE_MOCK_API) {
    // Mock API: Simulate network delay và trả về fake data
    await simulateLatency()
    return generateFakeSessionHistory(assessmentId, page, perPage)
  }

  // Real API: Gọi API thật
  try {
    const params: Record<string, string | number> = {
      page,
      per_page: perPage,
    }
    if (assessmentId) {
      params.assessment_id = assessmentId
    }
    const response = await get<SessionHistoryApiResponse>(
      API_ENDPOINTS.ASSESSMENT.HISTORY,
      params
    )
    return response
  } catch (error) {
    console.error('Error fetching session history:', error)
    throw error
  }
}

/**
 * API 5: Get Session History Detail
 * GET /api/sessions/history/{session_id}
 * 
 * Lấy chi tiết 1 session trong lịch sử
 * 
 * @param sessionId - Session ID
 * @returns SessionHistoryDetailApiResponse với chi tiết session
 */
export async function getSessionHistoryDetail(
  sessionId: number
): Promise<SessionHistoryDetailApiResponse> {
  if (USE_MOCK_API) {
    // Mock API: Simulate network delay và trả về fake data
    await simulateLatency()
    return generateFakeSessionHistoryDetail(sessionId)
  }

  // Real API: Gọi API thật
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.HISTORY_DETAIL.replace(
      ':session_id',
      sessionId.toString()
    )
    const response = await get<SessionHistoryDetailApiResponse>(endpoint)
    return response
  } catch (error) {
    console.error('Error fetching session history detail:', error)
    throw error
  }
}


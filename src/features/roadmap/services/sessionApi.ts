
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
  SessionQuestionItem,
  SessionQuestionOption,
  ApiResponse,
} from '../types'


interface BackendSessionStartResponse {
  sessionId: number
  assessmentId: number
  assessmentName: string
  userId: number
  sessionKey: string
  timeLimitMinutes: number
  startedAt: string // ISO 8601
  status: string
  remainingSeconds: number
}

interface BackendClientOption {
  id: number
  text: string
}

interface BackendQuestion {
  id: number
  questionContent: string
  score: number
  questionType: string
  options?: BackendClientOption[]
}

interface BackendUserAnswerState {
  questionId: number
  submittedData?: {
    selectedOptionId?: number
    selectedOptionIds?: number[]
    textAnswer?: string
  }
  isFlagged?: boolean
  isAnswered?: boolean
}

interface BackendExamPageResponse {
  questions: BackendQuestion[]
  all_question_ids: number[]
  sessionState: Record<number, BackendUserAnswerState>
  remainingSeconds: number
}

interface BackendSessionAnswerResponse {
  id: number
  questionId: number
  userAnswerJson: {
    selectedOptionId?: number
    selectedOptionIds?: number[]
    textAnswer?: string
  }
  isFlagged?: boolean
  isCorrectCalculated?: boolean
  scoreEarned?: number
  correctAnswerJson?: {
    selectedOptionId?: number
    selectedOptionIds?: number[]
    textAnswer?: string
  }
  explanation?: string
  gradedById?: number | null
}

interface BackendSessionResponse {
  sessionId: number
  assessmentId: number
  assessmentName: string
  userId: number
  sessionKey: string
  maxScore: number
  timeTaken?: number
  timeLimitMinutes: number
  startedAt: string
  submittedAt?: string
  status: string
  finalScore?: number
  userAnswers: BackendSessionAnswerResponse[]
  remainingSeconds: number
}


/**
 * Map Backend SessionStartResponse -> Frontend SessionStartApiResponse
 */
function mapBackendStartResponse(backend: BackendSessionStartResponse): SessionStartApiResponse {
  return {
    success: true,
    message: 'Session started successfully',
    data: {
      id: backend.sessionId,
      assessment_id: backend.assessmentId,
      user_id: backend.userId,
      session_key: backend.sessionKey,
      time_limit_minutes: backend.timeLimitMinutes,
      started_at: backend.startedAt,
      remaining_seconds: backend.remainingSeconds || undefined,
    },
    error: null,
  }
}

function mapOptionIdToKey(optionId: number, options: BackendClientOption[]): string {
  const index = options.findIndex(opt => opt.id === optionId)
  if (index === -1) return String(optionId)
  return String.fromCharCode(65 + index)
}

interface ExtendedSessionQuestionItem extends SessionQuestionItem {
  _optionIdMap?: Map<string, number>
}
interface ExtendedSessionQuestionItem extends SessionQuestionItem {
  _optionIdMap?: Map<string, number> // Map option key (A, B, C) -> option id (Long)
}

function mapBackendQuestionToFrontend(
  backendQ: BackendQuestion,
  userAnswerState?: BackendUserAnswerState
): ExtendedSessionQuestionItem {
  const optionIdMap = new Map<string, number>()
  const options: SessionQuestionOption[] | undefined = backendQ.options?.map((opt, idx) => {
    const key = String.fromCharCode(65 + idx)
    optionIdMap.set(key, opt.id)
    return {
      key,
      text: opt.text,
    }
  })

  let userAnswerJson: SessionQuestionItem['user_answer_json'] = null
  if (userAnswerState?.submittedData) {
    const submitted = userAnswerState.submittedData
    if (submitted.selectedOptionId !== undefined && backendQ.options) {
      userAnswerJson = {
        selected_key: mapOptionIdToKey(submitted.selectedOptionId, backendQ.options),
      }
    } else if (submitted.selectedOptionIds && backendQ.options) {
      userAnswerJson = {
        selected_keys: submitted.selectedOptionIds.map(id => mapOptionIdToKey(id, backendQ.options!)),
      }
    } else if (submitted.textAnswer) {
      userAnswerJson = {
        text: submitted.textAnswer,
      }
    }
  }

  return {
    id: backendQ.id,
    question_text: backendQ.questionContent,
    question_type: backendQ.questionType,
    score_points: backendQ.score ? Number(backendQ.score) : 0,
    user_answer_json: userAnswerJson,
    options,
    _optionIdMap: optionIdMap,
  }
}

function mapBackendExamPageToFrontend(
  backend: BackendExamPageResponse,
  assessmentTitle: string
): SessionDetailApiResponse {
  const questions: SessionQuestionItem[] = backend.questions.map(q => {
    const userAnswerState = backend.sessionState[q.id]
    return mapBackendQuestionToFrontend(q, userAnswerState)
  })

  return {
    success: true,
    data: {
      session_id: 0,
      status: 'in_progress',
      assessment_title: assessmentTitle,
      questions,
    },
    error: null,
  }
}

function mapFrontendAnswerToBackend(
  questionId: number,
  userAnswer: SubmitAssessmentRequest['answers'][0]['user_answer'],
  optionIdMap?: Map<string, number>
): {
  questionId: number
  userAnswerJson: {
    selectedOptionId?: number
    selectedOptionIds?: number[]
    textAnswer?: string
  }
  isFlagged?: boolean
} {
  const answerJson: any = {}

  if (userAnswer.type === 'single_choice' || userAnswer.type === 'true_false') {
    if (userAnswer.selected_key && optionIdMap) {
      const optionId = optionIdMap.get(userAnswer.selected_key)
      if (optionId !== undefined) {
        answerJson.selectedOptionId = optionId
      }
    }
  } else if (userAnswer.type === 'multiple_choice') {
    if (userAnswer.selected_keys && optionIdMap) {
      const optionIds = userAnswer.selected_keys
        .map(key => optionIdMap.get(key))
        .filter((id): id is number => id !== undefined)
      if (optionIds.length > 0) {
        answerJson.selectedOptionIds = optionIds
      }
    }
  } else if (userAnswer.type === 'fill_blank' || userAnswer.type === 'essay') {
    if (userAnswer.text) {
      answerJson.textAnswer = userAnswer.text
    }
  }

  return {
    questionId,
    userAnswerJson: answerJson,
    isFlagged: false,
  }
}

function mapBackendSessionResponseToSubmitResponse(
  backend: BackendSessionResponse
): SubmitAssessmentApiResponse {
  return {
    success: true,
    message: 'Bài kiểm tra đã được nộp thành công và hoàn tất chấm điểm.',
    data: {
      session_id: backend.sessionId,
      submitted_at: backend.submittedAt || new Date().toISOString(),
      time_taken: backend.timeTaken || 0,
      status: backend.status,
      final_result: {
        final_score: backend.finalScore ? Number(backend.finalScore) : 0,
        max_score: backend.maxScore ? Number(backend.maxScore) : 0,
      },
    },
    error: null,
  }
}

function mapBackendAnswerToReview(
  backend: BackendSessionAnswerResponse,
  questionOptions?: BackendClientOption[]
): SessionHistoryDetailApiResponse['data']['userAnswers'][0] {
  let userAnswerJson: any = {}
  if (backend.userAnswerJson) {
    if (backend.userAnswerJson.selectedOptionId !== undefined && questionOptions) {
      userAnswerJson.selected_key = mapOptionIdToKey(backend.userAnswerJson.selectedOptionId, questionOptions)
    } else if (backend.userAnswerJson.selectedOptionIds && questionOptions) {
      userAnswerJson.selected_keys = backend.userAnswerJson.selectedOptionIds.map(id =>
        mapOptionIdToKey(id, questionOptions)
      )
    } else if (backend.userAnswerJson.textAnswer) {
      userAnswerJson.text = backend.userAnswerJson.textAnswer
    }
  }

  let correctAnswerJson: any = {}
  if (backend.correctAnswerJson) {
    if (backend.correctAnswerJson.selectedOptionId !== undefined && questionOptions) {
      correctAnswerJson.selected_key = mapOptionIdToKey(backend.correctAnswerJson.selectedOptionId, questionOptions)
    } else if (backend.correctAnswerJson.selectedOptionIds && questionOptions) {
      correctAnswerJson.selected_keys = backend.correctAnswerJson.selectedOptionIds.map(id =>
        mapOptionIdToKey(id, questionOptions)
      )
    } else if (backend.correctAnswerJson.textAnswer) {
      correctAnswerJson.text = backend.correctAnswerJson.textAnswer
    }
  }

  return {
    id: backend.id,
    questionId: backend.questionId,
    userAnswerJson,
    isCorrectCalculated: backend.isCorrectCalculated || false,
    scoreEarned: backend.scoreEarned ? Number(backend.scoreEarned) : 0,
    correctAnswerJson,
    explanation: backend.explanation || null,
    gradedById: backend.gradedById || null,
  }
}

function mapBackendSessionToHistoryDetail(
  backend: BackendSessionResponse,
  questions?: BackendQuestion[]
): SessionHistoryDetailApiResponse {
  const questionOptionsMap = new Map<number, BackendClientOption[]>()
  if (questions) {
    questions.forEach(q => {
      if (q.options) {
        questionOptionsMap.set(q.id, q.options)
      }
    })
  }

  const userAnswers = backend.userAnswers.map(answer => {
    const options = questionOptionsMap.get(answer.questionId)
    return mapBackendAnswerToReview(answer, options)
  })

  return {
    success: true,
    data: {
      sessionId: backend.sessionId,
      assessmentId: backend.assessmentId,
      assessmentName: backend.assessmentName,
      userId: backend.userId,
      finalScore: backend.finalScore ? Number(backend.finalScore) : 0,
      maxScore: backend.maxScore ? Number(backend.maxScore) : 0,
      status: backend.status,
      timeTaken: backend.timeTaken || 0,
      timeLimitMinutes: backend.timeLimitMinutes,
      startedAt: backend.startedAt,
      submittedAt: backend.submittedAt || backend.startedAt,
      userAnswers,
    },
    error: null,
  }
}


export async function startSession(
  roadmapId: number,
  request: SessionStartRequest
): Promise<SessionStartApiResponse> {
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.START_SESSION.replace(':roadmapId', roadmapId.toString())
    
    const backendRequest = {
      assessmentId: request.assessment_id,
    }

    const response = await post<ApiResponse<BackendSessionStartResponse>>(endpoint, backendRequest)
    
    if (!response.success || !response.data) {
      throw new Error('Failed to start session')
    }

    return mapBackendStartResponse(response.data)
  } catch (error: any) {
    console.error('Error starting session:', error)
    throw error
  }
}

export async function getSessionDetails(
  roadmapId: number,
  sessionId: number,
  assessmentTitle?: string
): Promise<SessionDetailApiResponse & { 
  questionsWithMapping?: ExtendedSessionQuestionItem[]
  backendQuestions?: BackendQuestion[] // Thêm backend questions để dùng cho mapping
}> {
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.GET_SESSION_EXAM
      .replace(':roadmapId', roadmapId.toString())
      .replace(':sessionId', sessionId.toString())

    const firstResponse = await get<ApiResponse<BackendExamPageResponse>>(endpoint, {
      page: 0,
      size: 1,
    })

    if (!firstResponse.success || !firstResponse.data) {
      throw new Error('Failed to fetch session details')
    }

    const firstExamData = firstResponse.data
    const totalQuestions = firstExamData.all_question_ids?.length || 0

    let examData = firstExamData
    if (totalQuestions > examData.questions.length && totalQuestions > 0) {
      const fullResponse = await get<ApiResponse<BackendExamPageResponse>>(endpoint, {
        page: 0,
        size: totalQuestions,
      })

      if (fullResponse.success && fullResponse.data) {
        examData = fullResponse.data
      }
    }

    // Sử dụng assessmentTitle từ API, không hardcode fallback
    const frontendResponse = mapBackendExamPageToFrontend(examData, assessmentTitle || '')
    
    const questionsWithMapping = examData.questions.map(q => {
      const userAnswerState = examData.sessionState[q.id]
      return mapBackendQuestionToFrontend(q, userAnswerState)
    })

    return {
      ...frontendResponse,
      questionsWithMapping,
      backendQuestions: examData.questions,
    }
  } catch (error) {
    console.error('Error fetching session details:', error)
    throw error
  }
}

export async function submitAssessment(
  roadmapId: number,
  sessionId: number,
  sessionKey: string,
  request: SubmitAssessmentRequest,
  questions?: ExtendedSessionQuestionItem[]
): Promise<SubmitAssessmentApiResponse> {
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.SUBMIT_SESSION
      .replace(':roadmapId', roadmapId.toString())
      .replace(':sessionId', sessionId.toString())

    const questionMap = new Map<number, ExtendedSessionQuestionItem>()
    if (questions) {
      questions.forEach(q => {
        questionMap.set(q.id, q)
      })
    }

    const userAnswers = request.answers.map(answerItem => {
      const question = questionMap.get(answerItem.question_id) as ExtendedSessionQuestionItem | undefined
      if (!question) {
        throw new Error(`Question ${answerItem.question_id} not found`)
      }

      const backendAnswer = mapFrontendAnswerToBackend(
        answerItem.question_id,
        answerItem.user_answer,
        question._optionIdMap
      )

      return backendAnswer
    })

    const backendRequest = {
      sessionId,
      sessionKey,
      userAnswers,
    }

    console.log('[submitAssessment] Request:', {
      endpoint,
      roadmapId,
      sessionId,
      sessionKey,
      userAnswersCount: userAnswers.length,
      backendRequest: {
        sessionId,
        sessionKey,
        userAnswersCount: userAnswers.length,
      }
    })

    const response = await post<ApiResponse<BackendSessionResponse>>(endpoint, backendRequest)

    console.log('[submitAssessment] Response:', response)

    if (!response.success || !response.data) {
      let errorMsg = 'Failed to submit assessment'
      if (response.error) {
        // Convert ApiError to string if it's an object
        if (typeof response.error === 'string') {
          errorMsg = response.error
        } else if (typeof response.error === 'object' && response.error !== null) {
          errorMsg = (response.error as any).message || JSON.stringify(response.error)
        }
      }
      console.error('[submitAssessment] Failed response:', response)
      throw new Error(errorMsg)
    }

    return mapBackendSessionResponseToSubmitResponse(response.data)
  } catch (error: any) {
    console.error('Error submitting assessment:', error)
    // Log chi tiết error nếu có
    if (error.response?.data) {
      console.error('Error response data:', error.response.data)
    }
    if (error.message) {
      console.error('Error message:', error.message)
    }
    throw error
  }
}

export async function getSessionHistoryDetail(
  roadmapId: number,
  sessionId: number,
  questions?: BackendQuestion[]
): Promise<SessionHistoryDetailApiResponse> {
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.GET_SESSION_RESULT
      .replace(':roadmapId', roadmapId.toString())
      .replace(':sessionId', sessionId.toString())

    const response = await get<ApiResponse<BackendSessionResponse>>(endpoint)

    if (!response.success || !response.data) {
      throw new Error('Failed to fetch session detail')
    }

    if (!response.data) {
      throw new Error('Session data is null')
    }
    return mapBackendSessionToHistoryDetail(response.data, questions)
  } catch (error) {
    console.error('Error fetching session history detail:', error)
    throw error
  }
}

export async function getSessionHistory(
  _roadmapId: number,
  _assessmentId?: number,
  page: number = 1,
  perPage: number = 10
): Promise<SessionHistoryApiResponse> {
  return {
    success: true,
    data: [],
    error: null,
    meta: {
      pagination: {
        total_records: 0,
        items_count: 0,
        per_page: perPage,
        current_page: page,
        total_pages: 0,
      },
    },
  }
}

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
  sessionId?: number
  assessmentId?: number
  assessmentName?: string
  userId?: number
  sessionKey?: string
  timeLimitMinutes?: number
  startedAt?: string
  status?: string
  remainingSeconds?: number
  session_id?: number
  assessment_id?: number
  assessment_name?: string
  user_id?: number
  session_key?: string
  time_limit_minutes?: number
  started_at?: string
  remaining_seconds?: number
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

interface ExtendedSessionQuestionItem extends SessionQuestionItem {
  _optionIdMap?: Map<string, number>
}

function getValueWithFallback<T>(primary: T | undefined, fallback: T | undefined): T | undefined {
  return primary ?? fallback
}

function mapOptionIdToKey(optionId: number, options: BackendClientOption[]): string {
  const index = options.findIndex(opt => opt.id === optionId)
  if (index === -1) return String(optionId)
  return String.fromCharCode(65 + index)
}

function mapBackendStartResponse(backend: BackendSessionStartResponse): SessionStartApiResponse {
  const sessionId = getValueWithFallback(backend.sessionId, backend.session_id)
  const assessmentId = getValueWithFallback(backend.assessmentId, backend.assessment_id)
  const assessmentName = getValueWithFallback(backend.assessmentName, backend.assessment_name)
  const userId = getValueWithFallback(backend.userId, backend.user_id)
  const sessionKey = getValueWithFallback(backend.sessionKey, backend.session_key)
  const timeLimitMinutes = getValueWithFallback(backend.timeLimitMinutes, backend.time_limit_minutes) ?? 0
  const startedAt = getValueWithFallback(backend.startedAt, backend.started_at) ?? ''
  const remainingSeconds = getValueWithFallback(backend.remainingSeconds, backend.remaining_seconds)
  
  return {
    success: true,
    message: 'Session started successfully',
    data: {
      id: sessionId ?? 0,
      assessment_id: assessmentId ?? 0,
      assessment_name: assessmentName,
      user_id: userId ?? 0,
      session_key: sessionKey ?? '',
      time_limit_minutes: timeLimitMinutes,
      started_at: startedAt,
      remaining_seconds: remainingSeconds !== undefined ? remainingSeconds : undefined,
    },
    error: null,
  }
}

function mapUserAnswerJsonToFrontend(
  submittedData: BackendUserAnswerState['submittedData'],
  options?: BackendClientOption[]
): SessionQuestionItem['user_answer_json'] {
  if (!submittedData) return null

  if (submittedData.selectedOptionId !== undefined && options) {
    return { selected_key: mapOptionIdToKey(submittedData.selectedOptionId, options) }
  }
  
  if (submittedData.selectedOptionIds && options) {
    return { selected_keys: submittedData.selectedOptionIds.map(id => mapOptionIdToKey(id, options)) }
  }
  
  if (submittedData.textAnswer) {
    return { text: submittedData.textAnswer }
  }

  return null
}

function mapBackendQuestionToFrontend(
  backendQuestion: BackendQuestion,
  userAnswerState?: BackendUserAnswerState
): ExtendedSessionQuestionItem {
  const optionIdMap = new Map<string, number>()
  const options: SessionQuestionOption[] | undefined = backendQuestion.options?.map((opt, idx) => {
    const key = String.fromCharCode(65 + idx)
    optionIdMap.set(key, opt.id)
    return { key, text: opt.text }
  })

  const userAnswerJson = mapUserAnswerJsonToFrontend(userAnswerState?.submittedData, backendQuestion.options)

  return {
    id: backendQuestion.id,
    question_text: backendQuestion.questionContent,
    question_type: backendQuestion.questionType,
    score_points: backendQuestion.score ? Number(backendQuestion.score) : 0,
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

function buildBackendAnswerJson(
  userAnswer: SubmitAssessmentRequest['answers'][0]['user_answer'],
  optionIdMap?: Map<string, number>
): Record<string, any> {
  const answerJson: Record<string, any> = {}

  if ((userAnswer.type === 'single_choice' || userAnswer.type === 'true_false') && userAnswer.selected_key && optionIdMap) {
    const optionId = optionIdMap.get(userAnswer.selected_key)
    if (optionId !== undefined) {
      answerJson.selectedOptionId = optionId
    }
  } else if (userAnswer.type === 'multiple_choice' && userAnswer.selected_keys && optionIdMap) {
    const optionIds = userAnswer.selected_keys
      .map(key => optionIdMap.get(key))
      .filter((id): id is number => id !== undefined)
    if (optionIds.length > 0) {
      answerJson.selectedOptionIds = optionIds
    }
  } else if ((userAnswer.type === 'fill_blank' || userAnswer.type === 'essay') && userAnswer.text) {
    answerJson.textAnswer = userAnswer.text
  }

  return answerJson
}

function mapFrontendAnswerToBackend(
  questionId: number,
  userAnswer: SubmitAssessmentRequest['answers'][0]['user_answer'],
  optionIdMap?: Map<string, number>
): {
  questionId: number
  userAnswerJson: Record<string, any>
  isFlagged?: boolean
} {
  return {
    questionId,
    userAnswerJson: buildBackendAnswerJson(userAnswer, optionIdMap),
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

function mapUserAnswerJsonForReview(
  userAnswerJson: BackendSessionAnswerResponse['userAnswerJson'],
  questionOptions?: BackendClientOption[]
): Record<string, any> {
  const result: Record<string, any> = {}
  const originalData = { ...userAnswerJson }

  if (userAnswerJson.selectedOptionId !== undefined && questionOptions) {
    const mappedKey = mapOptionIdToKey(userAnswerJson.selectedOptionId, questionOptions)
    result.selected_key = mappedKey
    
    if (mappedKey === undefined || mappedKey === null) {
      result.selectedOptionId = userAnswerJson.selectedOptionId
    }
  } else if (userAnswerJson.selectedOptionIds && questionOptions) {
    const mappedKeys = userAnswerJson.selectedOptionIds.map(id => mapOptionIdToKey(id, questionOptions))
    result.selected_keys = mappedKeys
    
    if (mappedKeys.length === 0 || mappedKeys.some(k => k === undefined || k === null)) {
      result.selectedOptionIds = userAnswerJson.selectedOptionIds
    }
  } else if (userAnswerJson.textAnswer) {
    result.text = userAnswerJson.textAnswer
  }
  
  if (Object.keys(result).length === 0 && originalData) {
    return originalData as Record<string, any>
  }
  
  if (originalData.selectedOptionIds) {
    result.selectedOptionIds = originalData.selectedOptionIds
  }
  if (originalData.selectedOptionId !== undefined) {
    result.selectedOptionId = originalData.selectedOptionId
  }

  return result
}

function mapCorrectAnswerJsonForReview(
  correctAnswerJson: BackendSessionAnswerResponse['correctAnswerJson'],
  questionOptions?: BackendClientOption[]
): Record<string, any> | null {
  if (!correctAnswerJson) return null

  const result: Record<string, any> = {}

  if (correctAnswerJson.selectedOptionIds?.length && questionOptions) {
    result.selected_keys = correctAnswerJson.selectedOptionIds.map(id => mapOptionIdToKey(id, questionOptions))
  } else if (correctAnswerJson.selectedOptionId !== undefined && correctAnswerJson.selectedOptionId !== null && questionOptions) {
    result.selected_key = mapOptionIdToKey(correctAnswerJson.selectedOptionId, questionOptions)
  } else if (correctAnswerJson.textAnswer) {
    result.text = correctAnswerJson.textAnswer
  } else {
    return correctAnswerJson as Record<string, any>
  }

  return result
}

function mapBackendAnswerToReview(
  backend: BackendSessionAnswerResponse,
  questionOptions?: BackendClientOption[]
): SessionHistoryDetailApiResponse['data']['userAnswers'][0] {
  const userAnswerJson = backend.userAnswerJson 
    ? mapUserAnswerJsonForReview(backend.userAnswerJson, questionOptions)
    : {}
  
  const correctAnswerJson = mapCorrectAnswerJsonForReview(backend.correctAnswerJson, questionOptions) || {}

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
  const endpoint = API_ENDPOINTS.ASSESSMENT.START_SESSION.replace(':roadmapId', roadmapId.toString())
  const backendRequest = { assessmentId: request.assessment_id }

  const response = await post<ApiResponse<BackendSessionStartResponse>>(endpoint, backendRequest)
  
  if (!response.success || !response.data) {
    throw new Error('Failed to start session')
  }

  return mapBackendStartResponse(response.data)
}

export async function getSessionDetails(
  roadmapId: number,
  sessionId: number,
  assessmentTitle?: string
): Promise<SessionDetailApiResponse & { 
  questionsWithMapping?: ExtendedSessionQuestionItem[]
  backendQuestions?: BackendQuestion[] 
}> {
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
}

export async function submitAssessment(
  roadmapId: number,
  sessionId: number,
  sessionKey: string,
  request: SubmitAssessmentRequest,
  questions?: ExtendedSessionQuestionItem[]
): Promise<SubmitAssessmentApiResponse> {
  const endpoint = API_ENDPOINTS.ASSESSMENT.SUBMIT_SESSION
    .replace(':roadmapId', roadmapId.toString())
    .replace(':sessionId', sessionId.toString())

  const questionMap = new Map<number, ExtendedSessionQuestionItem>()
  if (questions) {
    questions.forEach(q => questionMap.set(q.id, q))
  }

  const userAnswers = request.answers.map(answerItem => {
    const question = questionMap.get(answerItem.question_id) as ExtendedSessionQuestionItem | undefined
    if (!question) {
      throw new Error(`Question ${answerItem.question_id} not found`)
    }

    return mapFrontendAnswerToBackend(
      answerItem.question_id,
      answerItem.user_answer,
      question._optionIdMap
    )
  })

  const backendRequest = { sessionId, sessionKey, userAnswers }
  const response = await post<ApiResponse<BackendSessionResponse>>(endpoint, backendRequest)

  if (!response.success || !response.data) {
    let errorMsg = 'Failed to submit assessment'
    if (response.error) {
      if (typeof response.error === 'string') {
        errorMsg = response.error
      } else if (typeof response.error === 'object' && response.error !== null) {
        errorMsg = (response.error as any).message || JSON.stringify(response.error)
      }
    }
    throw new Error(errorMsg)
  }

  return mapBackendSessionResponseToSubmitResponse(response.data)
}

export async function getSessionHistoryDetail(
  roadmapId: number,
  sessionId: number,
  questions?: BackendQuestion[]
): Promise<SessionHistoryDetailApiResponse> {
  const endpoint = API_ENDPOINTS.ASSESSMENT.GET_SESSION_RESULT
    .replace(':roadmapId', roadmapId.toString())
    .replace(':sessionId', sessionId.toString())

  const response = await get<ApiResponse<BackendSessionResponse>>(endpoint)

  if (!response.success || !response.data) {
    throw new Error('Failed to fetch session detail')
  }

  return mapBackendSessionToHistoryDetail(response.data, questions)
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

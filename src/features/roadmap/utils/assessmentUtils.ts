import type {
  AssessmentQuestion,
  AssessmentAnswer,
  QuestionType,
  SessionQuestionItem,
  SessionQuestionOption,
} from '../types'

export const QUESTION_TYPE_MAP: Record<string, QuestionType> = {
  single_choice: 'single_choice',
  multiple_choice: 'multiple_choice',
  true_false: 'true_false',
  fill_blank: 'fill_blank',
  essay: 'essay',
  coding: 'essay',
}

export function mapQuestionType(apiType: string): QuestionType {
  const normalizedType = apiType?.toLowerCase() || ''
  return QUESTION_TYPE_MAP[normalizedType] || 'single_choice'
}

export function mapQuestionOptions(apiOptions?: SessionQuestionOption[]) {
  if (!apiOptions) return undefined
  return apiOptions.map((opt) => ({ id: opt.key, text: opt.text }))
}

export function mapApiQuestionToFrontend(
  apiQuestion: SessionQuestionItem,
  questionNumber: number
): AssessmentQuestion {
  return {
    id: apiQuestion.id.toString(),
    questionNumber,
    type: mapQuestionType(apiQuestion.question_type),
    question: apiQuestion.question_text,
    options: mapQuestionOptions(apiQuestion.options),
    points: apiQuestion.score_points,
  }
}

export function extractAnswerData(inputData: any): string | string[] | undefined {
  if (!inputData) return undefined

  const data = inputData as any

  const listKeys =
    data.selected_keys ||
    data.selectedOptionIds ||
    data.selectedKeys ||
    data.correctOptionIds ||
    data.values
  if (Array.isArray(listKeys) && listKeys.length > 0) return listKeys

  const singleKey =
    data.selected_key ||
    data.selectedOptionId ||
    data.selectedKey ||
    data.value ||
    data.text

  if (singleKey !== undefined && singleKey !== null && String(singleKey) !== 'null') {
    return singleKey
  }

  try {
    const keys = Object.keys(data)
    for (const key of keys) {
      const val = data[key]
      if (Array.isArray(val) && val.length > 0) {
        return val
      }
    }
  } catch {
    // Ignore error
  }

  return undefined
}

export function parseUserAnswer(userAnswerJson: any): string | string[] | undefined {
  return extractAnswerData(userAnswerJson)
}

export function isAnswerEmpty(answer: string | string[]): boolean {
  return Array.isArray(answer) ? answer.length === 0 : !answer || answer.trim() === ''
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function normalizeToLowercase(value: any): string {
  return String(value).trim().toLowerCase()
}

export function normalizeArrayToLowercase(arr: any[]): string[] {
  return arr.map((v) => normalizeToLowercase(v)).filter(Boolean)
}

export function findQuestionById(
  questions: SessionQuestionItem[],
  questionId: number | string
): SessionQuestionItem | undefined {
  return questions.find(
    (q) => q.id === questionId || q.id.toString() === questionId.toString()
  )
}

export function findAnswerByQuestionId(
  answers: AssessmentAnswer[],
  questionId: string
): AssessmentAnswer | undefined {
  return answers.find((a) => {
    const aId = String(a.questionId).trim()
    const qId = String(questionId).trim()
    const directMatch = aId === qId
    const numericMatch =
      !isNaN(Number(aId)) && !isNaN(Number(qId)) && Number(aId) === Number(qId)
    const parsedMatch = parseInt(aId, 10) === parseInt(qId, 10)
    return directMatch || numericMatch || parsedMatch
  })
}

export function mapOptionIdToKey(
  optionId: number,
  backendOptions: any[],
  frontendOptions: any[]
): string {
  const backendOptionIndex = backendOptions.findIndex((o: any) => o.id === optionId)
  if (backendOptionIndex >= 0 && backendOptionIndex < frontendOptions.length) {
    const frontendOption = frontendOptions[backendOptionIndex]
    return frontendOption ? frontendOption.key : String(optionId)
  }
  return String(optionId)
}

export function mapOptionIdsToKeys(
  optionIds: number[],
  backendOptions: any[],
  frontendOptions: any[]
): string[] {
  return optionIds.map((id) => mapOptionIdToKey(id, backendOptions, frontendOptions))
}

export function createEmptyAnswer(questionType: string): string | string[] {
  return questionType?.toLowerCase() === 'multiple_choice' ? [] : ''
}

export function buildUserAnswerPayload(
  questionType: QuestionType,
  answer: string | string[] | undefined
): Record<string, any> {
  const payload: Record<string, any> = { type: questionType }

  if (!answer) {
    if (questionType === 'multiple_choice') payload.selected_keys = []
    else if (['single_choice', 'true_false'].includes(questionType)) payload.selected_key = ''
    else payload.text = ''
    return payload
  }

  if (questionType === 'multiple_choice') {
    payload.selected_keys = answer
  } else if (['single_choice', 'true_false'].includes(questionType)) {
    payload.selected_key = answer
  } else {
    payload.text = answer
  }

  return payload
}

export function formatTimeTaken(timeTaken: number): string {
  const minutes = Math.floor(timeTaken / 60)
  const seconds = timeTaken % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function getScoreColor(percentage: number): string {
  if (percentage >= 80) return '#10b981'
  if (percentage >= 60) return '#3b82f6'
  if (percentage >= 50) return '#f59e0b'
  return '#ef4444'
}

export function getScoreMessage(percentage: number): string {
  if (percentage >= 90) return 'Xuất sắc!'
  if (percentage >= 80) return 'Tốt lắm!'
  if (percentage >= 70) return 'Khá tốt!'
  if (percentage >= 60) return 'Đạt yêu cầu'
  if (percentage >= 50) return 'Cần cố gắng thêm'
  return 'Cần ôn tập lại'
}


import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import type {
  AssessmentInfo,
  AssessmentOverviewApiResponse,
  AssessmentOverviewApiData,
} from '../types'

function parseDuration(duration: string | number | undefined): number | undefined {
  if (!duration) return undefined
  return typeof duration === 'string' ? parseInt(duration, 10) : duration
}

function extractPassingScore(assessment: any): number {
  const passedScore = assessment.passedScore ?? assessment.passed_score ?? 0
  return typeof passedScore === 'number' ? Math.round(passedScore) : 0
}

function extractQuestionCount(apiData: any): number {
  return apiData.questionCount ?? apiData.question_count ?? 0
}

function extractTotalSessions(stats: any): number {
  return stats?.totalSessions ?? stats?.total_sessions ?? 0
}

export function mapApiResponseToAssessmentInfo(
  apiData: AssessmentOverviewApiData
): AssessmentInfo {
  const duration = parseDuration(apiData.assessment.duration)
  const passingScorePercent = extractPassingScore(apiData.assessment)
  const questionCount = extractQuestionCount(apiData)
  const totalSessions = extractTotalSessions(apiData.stats)

  return {
    id: apiData.assessment.id,
    title: apiData.assessment.name,
    description: apiData.assessment.description || undefined,
    type: apiData.assessment.type || undefined,
    metadata: {
      duration: duration ?? 0,
      questionCount: questionCount,
      questionTypes: [],
      passingScore: passingScorePercent > 0 ? passingScorePercent : undefined,
    },
    instructions: [],
    importantNotes: [],
    history: {
      attemptCount: totalSessions,
    },
  }
}

function buildEndpoint(roadmapId: number, assessmentId: number): string {
  const endpoint = API_ENDPOINTS.ASSESSMENT.OVERVIEW
    .replace(':roadmapId', roadmapId.toString())
    .replace(':assessmentId', assessmentId.toString())
  
  if (endpoint.includes(':roadmapId') || endpoint.includes(':assessmentId')) {
    throw new Error(`Endpoint replacement failed: ${endpoint}. roadmapId: ${roadmapId}, assessmentId: ${assessmentId}`)
  }
  
  return endpoint
}

function validateIds(roadmapId: number, assessmentId: number): void {
  if (!roadmapId || isNaN(roadmapId) || roadmapId <= 0) {
    throw new Error(`Invalid roadmapId: ${roadmapId}`)
  }
  if (!assessmentId || isNaN(assessmentId) || assessmentId <= 0) {
    throw new Error(`Invalid assessmentId: ${assessmentId}`)
  }
}

export async function getAssessmentOverview(
  roadmapId: number,
  assessmentId: number
): Promise<AssessmentInfo> {
  validateIds(roadmapId, assessmentId)
  
  const endpoint = buildEndpoint(roadmapId, assessmentId)
  const response = await get<AssessmentOverviewApiResponse>(endpoint)

  if (!response.success || !response.data) {
    throw new Error('Failed to fetch assessment overview')
  }

  return mapApiResponseToAssessmentInfo(response.data)
}

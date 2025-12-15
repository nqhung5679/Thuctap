import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import type {
  AssessmentInfo,
  AssessmentOverviewApiResponse,
  AssessmentOverviewApiData,
} from '../types'

export function mapApiResponseToAssessmentInfo(
  apiData: AssessmentOverviewApiData
): AssessmentInfo {
  const duration = apiData.assessment.duration
    ? (typeof apiData.assessment.duration === 'string' 
        ? parseInt(apiData.assessment.duration, 10) 
        : apiData.assessment.duration)
    : undefined

  const passedScore = (apiData.assessment as any).passedScore ?? 
                     (apiData.assessment as any).passed_score ?? 0
  const passingScorePercent = typeof passedScore === 'number' ? Math.round(passedScore) : 0

  const questionCount = (apiData as any).questionCount ?? 
                       (apiData as any).question_count ?? 0

  const totalSessions = (apiData.stats as any)?.totalSessions ?? 
                        (apiData.stats as any)?.total_sessions ?? 0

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

export async function getAssessmentOverview(
  roadmapId: number,
  assessmentId: number
): Promise<AssessmentInfo> {
  if (!roadmapId || isNaN(roadmapId) || roadmapId <= 0) {
    throw new Error(`Invalid roadmapId: ${roadmapId}`)
  }
  if (!assessmentId || isNaN(assessmentId) || assessmentId <= 0) {
    throw new Error(`Invalid assessmentId: ${assessmentId}`)
  }
  
  try {
    const endpoint = API_ENDPOINTS.ASSESSMENT.OVERVIEW
      .replace(':roadmapId', roadmapId.toString())
      .replace(':assessmentId', assessmentId.toString())
    
    if (endpoint.includes(':roadmapId') || endpoint.includes(':assessmentId')) {
      throw new Error(`Endpoint replacement failed: ${endpoint}. roadmapId: ${roadmapId}, assessmentId: ${assessmentId}`)
    }
    
    const response = await get<AssessmentOverviewApiResponse>(endpoint)

    if (!response.success || !response.data) {
      throw new Error('Failed to fetch assessment overview')
    }

    return mapApiResponseToAssessmentInfo(response.data)
  } catch (error) {
    console.error('Error fetching assessment overview:', error)
    throw error
  }
}


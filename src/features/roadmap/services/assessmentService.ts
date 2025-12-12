/**
 * Assessment Service
 * API service for assessment operations
 */

import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import type {
  AssessmentInfo,
  AssessmentOverviewApiResponse,
  AssessmentOverviewApiData,
} from '../types'

/**
 * Map API response to AssessmentInfo
 * Chỉ lấy dữ liệu từ API, không có hardcode
 */
export function mapApiResponseToAssessmentInfo(
  apiData: AssessmentOverviewApiData
): AssessmentInfo {
  // Parse duration from string to number (BE returns duration as string)
  const duration = typeof apiData.assessment.duration === 'string' 
    ? parseInt(apiData.assessment.duration, 10) 
    : apiData.assessment.duration || 30

  // Calculate passing score percentage (passedScore / maxScore * 100)
  const maxScore = apiData.assessment.score || 100
  const passedScore = apiData.assessment.passedScore || 0
  const passingScorePercent = maxScore > 0 ? Math.round((passedScore / maxScore) * 100) : 0

  return {
    id: apiData.assessment.id,
    title: apiData.assessment.name,
    metadata: {
      duration: duration, // Từ API
      questionCount: apiData.questionCount, // Từ API
      questionTypes: [], // Không có trong API, để empty array
      passingScore: passingScorePercent, // Tính từ passedScore / maxScore
    },
    instructions: [], // Không có trong API, để empty array
    importantNotes: [], // Không có trong API, để empty array
    history: {
      attemptCount: apiData.stats?.totalSessions || 0, // Từ API
      // highestScore và lastAttemptDate không có trong API, không set
    },
  }
}

/**
 * Get assessment overview
 * GET /api/roadmaps/{roadmapId}/assessments/{assessmentId}/overview
 * 
 * @param roadmapId - Roadmap ID
 * @param assessmentId - Assessment ID
 */
export async function getAssessmentOverview(
  roadmapId: number,
  assessmentId: number
): Promise<AssessmentInfo> {
  // Validate parameters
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
    
    // Verify the endpoint was replaced correctly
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


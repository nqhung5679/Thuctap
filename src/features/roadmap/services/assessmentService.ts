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
 * Generate fake assessment overview data
 * This will be replaced with actual API call when backend is ready
 */
function generateFakeAssessmentOverview(
  id: number,
  nodeName?: string
): AssessmentOverviewApiResponse {
  return {
    success: true,
    data: {
      assessment: {
        id,
        name: nodeName ? `Bài kiểm tra: ${nodeName}` : `Bài kiểm tra #${id}`,
        description:
          'Bài kiểm tra này giúp bạn đánh giá kiến thức và kỹ năng của mình về chủ đề này.',
        assessment_type: 'standard',
        duration: 30, // 30 phút
        max_score: 100,
        passed_score: 70,
      },
      questions_count: 20,
      stats: {
        total_sessions: 3,
        pass_rate: 75.5,
      },
    },
    error: null,
  }
}

/**
 * Hardcoded values - không có trong API response
 * Các giá trị này sẽ được fix cứng vì API không cung cấp
 */
const HARDCODED_QUESTION_TYPES = ['Trắc nghiệm', 'Đúng/Sai', 'Điền vào chỗ trống']

const HARDCODED_INSTRUCTIONS = [
  'Đọc kỹ câu hỏi trước khi trả lời',
  'Bạn có thể quay lại và sửa câu trả lời trước khi nộp bài',
  'Kiểm tra lại tất cả câu trả lời trước khi nộp bài',
]

const HARDCODED_IMPORTANT_NOTES = [
  'Hệ thống sẽ tự động nộp bài khi hết giờ',
  'Không được mở tab khác hoặc rời khỏi trang trong khi làm bài',
  'Kết quả sẽ được hiển thị ngay sau khi nộp bài',
]

/**
 * Map API response to AssessmentInfo
 * Chỉ lấy dữ liệu từ API, các phần còn lại được hardcode
 */
function mapApiResponseToAssessmentInfo(
  apiData: AssessmentOverviewApiData,
  nodeName?: string
): AssessmentInfo {
  return {
    id: apiData.assessment.id,
    title: apiData.assessment.name,
    metadata: {
      duration: apiData.assessment.duration, // Từ API
      questionCount: apiData.questions_count, // Từ API
      questionTypes: HARDCODED_QUESTION_TYPES, // Hardcode
      passingScore: apiData.assessment.passed_score, // Từ API
      // difficulty không có trong API, không set
    },
    instructions: HARDCODED_INSTRUCTIONS, // Hardcode
    importantNotes: HARDCODED_IMPORTANT_NOTES, // Hardcode
    history: {
      attemptCount: apiData.stats.total_sessions, // Từ API
      // highestScore và lastAttemptDate không có trong API, không set
    },
  }
}

/**
 * Get assessment overview
 * GET /api/assessments/{id}/overview
 * 
 * Currently returns fake data. When backend is ready, uncomment the API call
 * and remove the fake data generation.
 */
export async function getAssessmentOverview(
  id: number,
  nodeName?: string
): Promise<AssessmentInfo> {
  // TODO: Uncomment when backend is ready
  // try {
  //   const endpoint = API_ENDPOINTS.ASSESSMENT.OVERVIEW.replace(':id', id.toString())
  //   const response = await get<AssessmentOverviewApiResponse>(endpoint)
  //
  //   if (!response.success || !response.data) {
  //     throw new Error('Failed to fetch assessment overview')
  //   }
  //
  //   return mapApiResponseToAssessmentInfo(response.data, nodeName)
  // } catch (error) {
  //   console.error('Error fetching assessment overview:', error)
  //   throw error
  // }

  // Fake data for now
  const fakeResponse = generateFakeAssessmentOverview(id, nodeName)
  return mapApiResponseToAssessmentInfo(fakeResponse.data, nodeName)
}


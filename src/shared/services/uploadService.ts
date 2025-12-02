/**
 * Upload Service
 * API service for file upload operations
 */

import { post } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'

/**
 * Upload bucket types
 */
export type UploadBucket = 'roadmap-avatar' | 'user-avatar' | 'temp'

/**
 * Upload response from backend
 */
export interface UploadResponse {
  fileName: string
  contentType: string
  size: number
  url: string
}

/**
 * Upload a file to the specified bucket
 * @param file - The file to upload
 * @param bucket - The bucket to upload to (roadmap-avatar, user-avatar, temp)
 * @returns Promise with upload response containing file info and URL
 */
export async function uploadFile(
  file: File,
  bucket: UploadBucket
): Promise<UploadResponse> {
  // Tạo FormData
  const formData = new FormData()
  formData.append('file', file)

  // Thay thế :bucket trong endpoint
  const endpoint = API_ENDPOINTS.UPLOAD.UPLOAD.replace(':bucket', bucket)

  // Gọi API với FormData
  const response = await post<ApiResponse<UploadResponse>>(endpoint, formData)
  
  return unwrapApiResponse(response)
}

/**
 * Upload user avatar
 * @param file - The avatar image file
 * @returns Promise with upload response
 */
export async function uploadUserAvatar(file: File): Promise<UploadResponse> {
  return uploadFile(file, 'user-avatar')
}

/**
 * Upload roadmap avatar
 * @param file - The roadmap image file
 * @returns Promise with upload response
 */
export async function uploadRoadmapAvatar(file: File): Promise<UploadResponse> {
  return uploadFile(file, 'roadmap-avatar')
}

/**
 * Upload temporary file
 * @param file - The temporary file
 * @returns Promise with upload response
 */
export async function uploadTempFile(file: File): Promise<UploadResponse> {
  return uploadFile(file, 'temp')
}



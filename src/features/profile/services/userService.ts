import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'
import { joinURL } from '@/shared/utils/http'
import { put } from '@/services/api'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'
import type { UpdateProfileData } from '../types'
import type { UserProfileResponse } from '@/features/auth/services'

export interface UploadAvatarResponse {
  success: boolean
  message: string
  avatarUrl: string
}

/**
 * Upload avatar qua API thật.
 * Gửi file lên bucket `user-avatar`, trả về URL từ backend.
 */
export const uploadAvatar = async (file: File): Promise<UploadAvatarResponse> => {
  // Validate file type
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Please upload a JPEG, PNG, GIF, or WebP image.')
  }

  // Validate file size (max 5MB)
  const maxSize = 5 * 1024 * 1024 // 5MB
  if (file.size > maxSize) {
    throw new Error('File size exceeds 5MB. Please upload a smaller image.')
  }

  const formData = new FormData()
  formData.append('avatarFile', file)

  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
  const tokenType = getStorageItem<string>(STORAGE_KEYS.TOKEN_TYPE) || 'Bearer'

  const response = await fetch(joinURL(API_ENDPOINTS.BASE_URL, '/api/users/upload-avatar'), {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `${tokenType} ${token}` } : {}),
    },
    body: formData,
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  // Backend trả về ApiResponse<String> với message thành công
  // Để UI cập nhật ngay, tạm thời dùng blob URL từ file local
  // TODO: Sau khi backend upload xong, nên gọi lại GET /api/users/profile để lấy avatar URL thật từ backend
  const blobUrl = URL.createObjectURL(file)
  return {
    success: true,
    message: 'Avatar uploaded successfully',
    avatarUrl: blobUrl,
  }
}

export const updateProfile = async (data: UpdateProfileData): Promise<UserProfileResponse> => {
  const response = await put<ApiResponse<UserProfileResponse>>(
    API_ENDPOINTS.AUTH.PROFILE,
    data
  )
  return unwrapApiResponse(response)
}



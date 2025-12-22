import { get } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'
import type { ApiResponse } from '@/shared/utils/http'
import type { Category } from '../types'

export async function getCategories(): Promise<Category[]> {
  try {
    // Check if user is authenticated, if not use skipAuth for public access
    const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
    const response = await get<ApiResponse<Category[]>>(
      API_ENDPOINTS.CATEGORY.LIST,
      undefined,
      { skipAuth: !token }
    )
    
    // Handle null response (401 when skipAuth is true)
    if (!response || !response.success || !response.data) {
      return []
    }

    return response.data
  } catch {
    return []
  }
}

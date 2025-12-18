import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import type { ApiResponse } from '@/shared/utils/http'
import type { Category } from '../types'

export async function getCategories(): Promise<Category[]> {
  try {
    const response = await get<ApiResponse<Category[]>>(API_ENDPOINTS.CATEGORY.LIST)
    
    if (!response.success || !response.data) {
      return []
    }

    return response.data
  } catch {
    return []
  }
}

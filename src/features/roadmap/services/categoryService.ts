/**
 * Category Service
 * API service for category operations
 */

import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'
import type { Category } from '../types'

/**
 * Get list of categories
 * GET /api/categories
 */
export async function getCategories(): Promise<Category[]> {
  try {
    const response = await get<ApiResponse<Category[]>>(API_ENDPOINTS.CATEGORY.LIST)
    
    if (!response.success || !response.data) {
      console.error('Failed to fetch categories:', response.error)
      return []
    }

    return response.data
  } catch (error) {
    console.error('Error fetching categories:', error)
    return []
  }
}


/**
 * Tag Service
 * Real API service for tag operations
 */

import { get } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem } from '@/shared/utils'
import type { ApiResponse } from '@/shared/utils/http'
import type { Tag, TagListResponse, TagFilters } from '../types'

/**
 * Get list of tags
 * GET /api/tags
 */
export async function getTags(filters?: TagFilters): Promise<TagListResponse> {
  const params: Record<string, string | number | undefined> = {}
  
  if (filters?.keyword) {
    params.keyword = filters.keyword
  }
  if (filters?.page) {
    params.page = filters.page
  }
  if (filters?.per_page) {
    params.per_page = filters.per_page
  }

  // Check if user is authenticated, if not use skipAuth for public access
  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
  const response = await get<TagListResponse>(
    API_ENDPOINTS.TAG.LIST, 
    params,
    { skipAuth: !token }
  )
  
  // Handle null response (401 when skipAuth is true)
  if (!response) {
    return {
      success: false,
      data: null,
      error: {
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Please log in to view tags',
      },
      meta: null,
    }
  }
  
  return response
}

/**
 * Get tag by ID
 * GET /api/tags/:id
 */
export async function getTagById(id: number): Promise<Tag> {
  const url = API_ENDPOINTS.TAG.GET_BY_ID.replace(':id', id.toString())
  const response = await get<ApiResponse<Tag>>(url)
  
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Tag not found')
  }
  
  return response.data
}


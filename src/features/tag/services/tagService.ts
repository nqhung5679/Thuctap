/**
 * Tag Service
 * Real API service for tag operations
 */

import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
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

  const response = await get<TagListResponse>(API_ENDPOINTS.TAG.LIST, params)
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


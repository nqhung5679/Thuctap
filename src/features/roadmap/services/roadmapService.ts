/**
 * Roadmap Service
 * API service for roadmap operations
 */

import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'
import { ROADMAP_DEFAULTS } from '../constants/messages'
import type {
  Roadmap,
  RoadmapListResponse,
  RoadmapFilters,
  RoadmapViewApiResponse,
} from '../types'

/**
 * Convert relative URL to absolute URL if needed
 * If URL starts with /files/, prepend BASE_URL
 */
function normalizeImageUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined
  // If URL is already absolute (starts with http:// or https://), return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // If URL starts with /files/, prepend BASE_URL
  if (url.startsWith('/files/')) {
    return `${API_ENDPOINTS.BASE_URL}${url}`
  }
  // If URL starts with /, it's relative to current origin, prepend BASE_URL
  if (url.startsWith('/')) {
    return `${API_ENDPOINTS.BASE_URL}${url}`
  }
  // Otherwise return as is
  return url
}

/**
 * Map backend RoadmapResponse to frontend Roadmap format
 */
function mapRoadmapResponse(backendRoadmap: any): Roadmap {
  const avatarUrl = normalizeImageUrl(backendRoadmap.avatarUrl)
  return {
    id: backendRoadmap.id,
    name: backendRoadmap.name,
    avatarUrl: avatarUrl,
    createdAt: backendRoadmap.createdAt,
    updatedAt: backendRoadmap.updatedAt,
    authorName: backendRoadmap.authorName,
    category: backendRoadmap.category,
    tags: backendRoadmap.tags || [],
    // Frontend convenience aliases
    avatar_url: avatarUrl,
    created_at: backendRoadmap.createdAt,
    updated_at: backendRoadmap.updatedAt,
    author: backendRoadmap.authorName,
    icon: backendRoadmap.icon,
    description: backendRoadmap.description,
  }
}

/**
 * Get list of roadmaps
 * GET /api/roadmaps
 * Note: Backend currently doesn't support filters, returns all roadmaps
 */
export async function getRoadmaps(filters?: RoadmapFilters): Promise<RoadmapListResponse> {
  try {
    // Backend API currently doesn't support query params, returns all roadmaps
    // Filters will be handled client-side for now
    const response = await get<ApiResponse<Roadmap[]>>(API_ENDPOINTS.ROADMAP.LIST)
    
    if (!response.success || !response.data) {
      return {
        success: false,
        data: null,
        error: response.error ? {
          status: response.error.code || 500,
          code: 'UNKNOWN_ERROR',
          message: response.error.message || 'Failed to fetch roadmaps',
        } : {
          status: 500,
          code: 'UNKNOWN_ERROR',
          message: 'Failed to fetch roadmaps',
        },
        meta: null,
      }
    }

    // Map backend response to frontend format
    let roadmaps = response.data.map(mapRoadmapResponse)

    // Client-side filtering (since backend doesn't support filters yet)
    if (filters?.keyword) {
      const keyword = filters.keyword.toLowerCase()
      roadmaps = roadmaps.filter((roadmap) =>
        roadmap.name.toLowerCase().includes(keyword) ||
        roadmap.category?.name?.toLowerCase().includes(keyword) ||
        roadmap.tags?.some((tag) => tag.name.toLowerCase().includes(keyword))
      )
    }

    if (filters?.category) {
      // Support both category ID (number) and category name (string)
      if (typeof filters.category === 'number') {
        roadmaps = roadmaps.filter((roadmap) =>
          roadmap.category?.id === filters.category
        )
      } else if (typeof filters.category === 'string') {
        const categoryName = filters.category.toLowerCase()
        roadmaps = roadmaps.filter((roadmap) =>
          roadmap.category?.name?.toLowerCase() === categoryName
        )
      }
    }

    if (filters?.tag) {
      roadmaps = roadmaps.filter((roadmap) =>
        roadmap.tags?.some((tag) => tag.name.toLowerCase() === filters.tag?.toLowerCase())
      )
    }

    // Client-side pagination
    const totalRecords = roadmaps.length
    const page = filters?.page || ROADMAP_DEFAULTS.PAGE
    const perPage = filters?.per_page || ROADMAP_DEFAULTS.PER_PAGE
    const startIndex = (page - 1) * perPage
    const endIndex = startIndex + perPage
    const paginated = roadmaps.slice(startIndex, endIndex)

    return {
      success: true,
      data: paginated,
      error: null,
      meta: {
        pagination: {
          total_records: totalRecords,
          items_count: paginated.length,
          per_page: perPage,
          current_page: page,
          total_pages: Math.ceil(totalRecords / perPage),
        },
      },
    }
  } catch (error) {
    return {
      success: false,
      data: null,
      error: {
        status: (error as any)?.status || 500,
        code: 'UNKNOWN_ERROR',
        message: (error as any)?.message || 'Failed to fetch roadmaps',
      },
      meta: null,
    }
  }
}

/**
 * Search roadmaps by keyword
 * GET /api/search?keyword=...
 */
export async function searchRoadmaps(keyword: string, page?: number, perPage?: number): Promise<RoadmapListResponse> {
  const params = new URLSearchParams()
  params.append('keyword', keyword)
  
  if (page) {
    params.append('page', page.toString())
  }
  if (perPage) {
    params.append('per_page', perPage.toString())
  }

  const url = `${API_ENDPOINTS.ROADMAP.SEARCH}?${params.toString()}`
  const response = await get<RoadmapListResponse>(url)
  return response
}

/**
 * Get roadmap by ID
 * GET /api/roadmaps/:id
 */
export async function getRoadmapById(id: number): Promise<Roadmap> {
  const url = API_ENDPOINTS.ROADMAP.GET_BY_ID.replace(':id', id.toString())
  const response = await get<ApiResponse<Roadmap>>(url)
  
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Roadmap not found')
  }
  
  return response.data
}

/**
 * Get roadmap JSON data for builder
 * GET /api/roadmaps/:id/json
 */
export async function getRoadmapJson(id: number): Promise<any> {
  const url = API_ENDPOINTS.ROADMAP.GET_JSON.replace(':id', id.toString())
  const response = await get<any>(url)
  return unwrapApiResponse(response)
}

/**
 * Get roadmap view data (read-only for viewing)
 * GET /api/roadmaps/builder/:id
 */
export async function getRoadmapView(id: number): Promise<RoadmapViewApiResponse> {
  const url = API_ENDPOINTS.ROADMAP.BUILDER.GET.replace(':id', id.toString())
  const response = await get<RoadmapViewApiResponse>(url)
  return response
}


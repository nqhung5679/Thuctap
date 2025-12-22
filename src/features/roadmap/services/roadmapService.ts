import { get } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'
import { getStorageItem } from '@/shared/utils'
import type {
  Roadmap,
  RoadmapListResponse,
  RoadmapFilters,
  RoadmapViewApiResponse,
} from '../types'

function normalizeImageUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  if (url.startsWith('/files/') || url.startsWith('/')) {
    return `${API_ENDPOINTS.BASE_URL}${url}`
  }
  return url
}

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
    avatar_url: avatarUrl,
    created_at: backendRoadmap.createdAt,
    updated_at: backendRoadmap.updatedAt,
    author: backendRoadmap.authorName,
    icon: backendRoadmap.icon,
    description: backendRoadmap.description,
  }
}

export async function getRoadmaps(
  filters?: RoadmapFilters
): Promise<RoadmapListResponse> {
  try {
    // Check if user is authenticated, if not use skipAuth for public access
    const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
    const response = await get<ApiResponse<Roadmap[]>>(
      API_ENDPOINTS.ROADMAP.LIST,
      undefined,
      { skipAuth: !token }
    )
    
    // Handle null response (401 when skipAuth is true) - return empty data for public access
    if (!response) {
      return {
        success: true,
        data: [],
        error: null,
        meta: {
          pagination: {
            total_records: 0,
            items_count: 0,
            per_page: 0,
            current_page: 1,
            total_pages: 1,
          },
        },
      }
    }
    
    if (!response.success || !response.data) {
      // Handle 401 gracefully for public access - return empty data instead of error
      const isUnauthorized = response.error?.status === 401 || response.error?.code === 401
      if (isUnauthorized && !token) {
        // Public access - return empty data instead of error
        return {
          success: true,
          data: [],
          error: null,
          meta: {
            pagination: {
              total_records: 0,
              items_count: 0,
              per_page: 0,
              current_page: 1,
              total_pages: 1,
            },
          },
        }
      }
      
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

    let roadmaps = response.data.map(mapRoadmapResponse)
    
    if (filters?.keyword) {
      const keyword = filters.keyword.toLowerCase()
      roadmaps = roadmaps.filter((roadmap) =>
        roadmap.name.toLowerCase().includes(keyword) ||
        roadmap.category?.name?.toLowerCase().includes(keyword) ||
        roadmap.tags?.some((tag) => tag.name.toLowerCase().includes(keyword))
      )
    }

    if (filters?.category) {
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

    return {
      success: true,
      data: roadmaps,
      error: null,
      meta: {
        pagination: {
          total_records: roadmaps.length,
          items_count: roadmaps.length,
          per_page: roadmaps.length,
          current_page: 1,
          total_pages: 1,
        },
      },
    }
  } catch (error) {
    // Handle 401 gracefully for public access
    const isUnauthorized = 
      (error as any)?.response?.status === 401 ||
      (error as any)?.status === 401
    
    if (isUnauthorized && !getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)) {
      // Public access - return empty data instead of error
      return {
        success: true,
        data: [],
        error: null,
        meta: {
          pagination: {
            total_records: 0,
            items_count: 0,
            per_page: 0,
            current_page: 1,
            total_pages: 1,
          },
        },
      }
    }
    
    return {
      success: false,
      data: null,
      error: {
        status: (error as any)?.response?.status || (error as any)?.status || 500,
        code: 'UNKNOWN_ERROR',
        message: (error as any)?.message || 'Failed to fetch roadmaps',
      },
      meta: null,
    }
  }
}

export async function searchRoadmaps(
  keyword: string,
  page?: number,
  perPage?: number
): Promise<RoadmapListResponse> {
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

export async function getRoadmapById(id: number): Promise<Roadmap> {
  const url = API_ENDPOINTS.ROADMAP.GET_BY_ID.replace(':id', id.toString())
  // Check if user is authenticated, if not use skipAuth for public access
  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
  const response = await get<ApiResponse<Roadmap>>(
    url,
    undefined,
    { skipAuth: !token }
  )
  
  // Handle null response (401 when skipAuth is true)
  if (!response) {
    throw new Error('Roadmap not found or requires authentication')
  }
  
  if (!response.success || !response.data) {
    throw new Error(response.error?.message || 'Roadmap not found')
  }
  
  return response.data
}

export async function getRoadmapJson(id: number): Promise<any> {
  const url = API_ENDPOINTS.ROADMAP.GET_JSON.replace(':id', id.toString())
  // Check if user is authenticated, if not use skipAuth for public access
  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
  const response = await get<any>(
    url,
    undefined,
    { skipAuth: !token }
  )
  
  // Handle null response (401 when skipAuth is true)
  if (!response) {
    return null
  }
  
  return unwrapApiResponse(response)
}

export async function getRoadmapView(
  id: number
): Promise<RoadmapViewApiResponse> {
  try {
    const url = API_ENDPOINTS.ROADMAP.BUILDER.GET.replace(':id', id.toString())
    // Check if user is authenticated, if not use skipAuth for public access
    const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
    const response = await get<RoadmapViewApiResponse>(
      url,
      undefined,
      { skipAuth: !token }
    )
    
    // Handle null response (401 when skipAuth is true)
    if (!response) {
      return {
        success: false,
        message: 'Please log in to view roadmap',
        errors: [{
          status: 401,
          code: 'UNAUTHORIZED',
          message: 'Please log in to view roadmap',
        }],
        meta: null,
      } as RoadmapViewApiResponse
    }
    
    return response
  } catch (error: unknown) {
    // Handle 404 and 403 errors gracefully
    const httpError = error as { response?: { status?: number; data?: unknown } }
    const status = httpError?.response?.status
    
    if (status === 404) {
      return {
        success: false,
        message: 'Roadmap builder data not found',
        errors: [{
          status: 404,
          code: 'NOT_FOUND',
        message: 'Roadmap builder data not found',
        }],
        meta: null,
      } as RoadmapViewApiResponse
    }
    
    if (status === 403) {
      return {
        success: false,
        message: 'Forbidden: You do not have permission to access this roadmap',
        errors: [{
          status: 403,
          code: 'FORBIDDEN',
          message: 'Forbidden: You do not have permission to access this roadmap',
        }],
        meta: null,
      } as RoadmapViewApiResponse
    }
    
    // Re-throw other errors
    throw error
  }
}

export interface RoadmapLinkSelect {
  id: number
  name: string
}

export async function getRoadmapLinks(): Promise<RoadmapLinkSelect[]> {
  try {
    const response = await get<ApiResponse<RoadmapLinkSelect[]>>(API_ENDPOINTS.ROADMAP.LIST_ROADMAPS_LINK)
    
    if (!response.success || !response.data) {
      return []
    }
    
    return response.data
  } catch (error) {
    console.error('Error fetching roadmap links:', error)
    return []
  }
}

export async function selectRoadmapLink(
  roadmapId: number,
  nodeKey: string,
  linkRoadmapId: number
): Promise<boolean> {
  try {
    const url = API_ENDPOINTS.ROADMAP.BUILDER.SELECT_ROADMAP_LINK
      .replace(':id', roadmapId.toString())
      .replace(':nodeKey', nodeKey)
      .replace(':linkRoadmapId', linkRoadmapId.toString())
    
    const { post } = await import('@/services/api')
    const response = await post<ApiResponse<boolean>>(url, {})
    
    return response.success && response.data === true
  } catch (error) {
    console.error('Error selecting roadmap link:', error)
    return false
  }
}

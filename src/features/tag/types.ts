/**
 * Tag feature types
 * Based on API documentation
 */

// Tag type matching API response
export interface Tag {
  id: number
  name: string
  description?: string
}

// Pagination metadata
export interface PaginationMeta {
  total_records: number
  items_count: number
  per_page: number
  current_page: number
  total_pages: number
}

// API Error response
export interface ApiError {
  status: number
  code: string
  message: string
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean
  data: T | null
  error: ApiError | null
  meta?: {
    pagination: PaginationMeta
  } | null
}

// Tag list response
export type TagListResponse = ApiResponse<Tag[]>

// Tag filters for API
export interface TagFilters {
  keyword?: string
  page?: number
  per_page?: number
}


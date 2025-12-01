/**
 * Roadmap feature types
 * Based on API documentation
 */

// Category type
export interface Category {
  id: number
  name: string
  description?: string
}

// Tag type
export interface Tag {
  id: number
  name: string
}

// Roadmap type matching API response
// Backend returns: id, name, avatarUrl, createdAt, updatedAt, authorName, category, tags
export interface Roadmap {
  id: number
  name: string
  avatarUrl?: string // Backend field name
  createdAt?: string // Backend field name (ISO string)
  updatedAt?: string // Backend field name (ISO string)
  authorName?: string // Backend field name
  category: Category
  tags: Tag[]
  // Frontend convenience fields (mapped from backend)
  avatar_url?: string // Alias for avatarUrl
  created_at?: string // Alias for createdAt
  updated_at?: string // Alias for updatedAt
  author?: string // Alias for authorName
  icon?: string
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

// Roadmap list response
export type RoadmapListResponse = ApiResponse<Roadmap[]>

// Roadmap filters for API
export interface RoadmapFilters {
  keyword?: string
  tag?: string
  category?: string | number // Support both category name (string) and category ID (number)
  page?: number
  per_page?: number
}

// Roadmap Builder JSON Structure
export interface RoadmapNode {
  id: string
  x: number
  y: number
  title: string
  description?: string
  level: number
  parentId?: string
}

export interface RoadmapEdge {
  from: string
  to: string
}

export interface RoadmapJson {
  id: number
  name: string
  nodes: RoadmapNode[]
  edges: RoadmapEdge[]
}


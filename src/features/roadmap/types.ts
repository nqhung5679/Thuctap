/**
 * Roadmap feature types
 */

export interface Roadmap {
  id: string
  title: string
  description?: string
  category: string
  thumbnail?: string
  icon?: 'react' | 'spring' | 'node' | 'python' | 'java' | 'angular' | 'vue' | 'docker' | 'kubernetes' | 'aws'
  progress?: number
  totalItems?: number
  completedItems?: number
  color?: string
  tags?: string[]
  skillTags?: string[]
}

export interface RoadmapFilters {
  category?: string
  search?: string
}


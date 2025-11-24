/**
 * Roadmap feature types
 */

export interface Roadmap {
  id: string
  title: string
  description?: string
  category: string
  thumbnail?: string
  icon?: 
    | 'react'
    | 'spring'
    | 'node'
    | 'python'
    | 'java'
    | 'angular'
    | 'vue'
    | 'docker'
    | 'kubernetes'
    | 'aws'
    | 'mobile'
    | 'database'
    | 'ml'
    | 'serverless'
    | 'security'
    | 'architecture'
    | 'palette'
    | 'camera'
    | 'video'
    | 'pen-tool'
    | 'home'
    | 'music'
    | 'trending-up'
    | 'briefcase'
    | 'dollar-sign'
    | 'rocket'
    | 'bar-chart'
    | 'file-text'
    | 'smartphone'
    | 'globe'
    | 'book-open'
    | 'mic'
    | 'users'
    | 'message-circle'
    | 'shake-hands'
    | 'calendar'
    | 'laptop'
    | 'activity'
    | 'coffee'
    | 'sun'
    | 'linkedin'
    | 'link'
    | 'cpu'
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


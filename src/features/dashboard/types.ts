/**
 * Dashboard Types
 * Type definitions for dashboard feature
 */

export interface RoadmapCard {
  id: string
  title: string
  category: string
  image?: string
  description?: string
}

export interface DashboardFilters {
  category?: string
  search?: string
}


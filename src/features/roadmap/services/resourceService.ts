/**
 * Resource Service
 * Real API service for node resources
 */

import { get } from '@/services/api'
import { API_ENDPOINTS } from '@/shared/constants'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'
import type { ResourceResponse } from '../types'

/**
 * Get resources for a specific node in a roadmap
 * Resources are already included in the builder response, so this function
 * is mainly for consistency. In most cases, resources should be read from node data.
 */
export async function getNodeResources(
  roadmapId: number,
  nodeKey: string
): Promise<ResourceResponse[]> {
  try {
    // Note: Backend may not have a separate GET endpoint for node resources
    // Resources are typically included in the builder response
    // If a separate endpoint exists, it would be:
    // const url = `/api/roadmaps/${roadmapId}/builder/nodes/${nodeKey}/resources`
    // For now, we'll return empty array and rely on resources from node data
    // This function is kept for future API endpoint support
    
    // TODO: Implement when backend provides GET endpoint for node resources
    // const url = API_ENDPOINTS.ROADMAP.BUILDER.GET.replace(':id', roadmapId.toString())
    // const url = `${url}/nodes/${nodeKey}/resources`
    // const response = await get<ApiResponse<ResourceResponse[]>>(url)
    // return unwrapApiResponse(response) || []
    
    return []
  } catch (error) {
    console.error('Error fetching node resources:', error)
    return []
  }
}

/**
 * Map backend ResourceResponse to frontend Resource format
 * Backend uses: resource_type (LINK, COURSE, FILE)
 * Frontend uses: type ('link' | 'course' | 'file')
 */
export function mapResourceType(backendType: string): 'link' | 'course' | 'file' {
  const normalized = (backendType || '').toUpperCase()
  
  switch (normalized) {
    case 'COURSE':
      return 'course'
    case 'LINK':
      return 'link'
    case 'FILE':
      return 'file'
    default:
      return 'link' // Default fallback to LINK
  }
}

/**
 * Convert backend ResourceResponse to frontend Resource format
 */
export interface Resource {
  id: string
  title: string
  type: 'link' | 'course' | 'file'
  url: string
}

export function mapResourceResponseToResource(backendResource: ResourceResponse): Resource {
  return {
    id: backendResource.id.toString(),
    title: backendResource.name,
    type: mapResourceType(backendResource.resource_type),
    url: backendResource.resource_url,
  }
}


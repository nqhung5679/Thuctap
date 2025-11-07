/**
 * Base API service
 * Handles common API operations and configuration
 */

import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { getStorageItem, removeStorageItem } from '@/shared/utils'
import { parseJSON, isSuccessResponse, handleApiError } from '@/shared/utils/http'

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>
}

/**
 * Get base URL for API requests
 */
export const getBaseURL = (): string => {
  return API_ENDPOINTS.BASE_URL
}

/**
 * Get default headers for API requests
 */
export const getDefaultHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

/**
 * Make API request
 */
export const apiRequest = async <T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> => {
  const url = `${getBaseURL()}${endpoint}`
  const config: RequestInit = {
    ...options,
    headers: {
      ...getDefaultHeaders(),
      ...options.headers,
    },
  }

  try {
    const response = await fetch(url, config)

    if (!isSuccessResponse(response)) {
      // Handle 401 Unauthorized - clear tokens and redirect to login
      if (response.status === 401) {
        removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
        removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
        // Redirect to login page
        window.location.href = '/login'
        throw await handleApiError(response)
      }

      throw await handleApiError(response)
    }

    const result = await parseJSON<T>(response)
    if (result === null) {
      throw new Error('Failed to parse response')
    }
    return result
  } catch (error) {
    console.error('API request error:', error)
    throw error
  }
}

/**
 * GET request
 */
export const get = async <T = unknown>(
  endpoint: string,
  params: Record<string, string | number | boolean> = {}
): Promise<T> => {
  const queryString = new URLSearchParams(
    Object.entries(params).reduce(
      (acc, [key, value]) => {
        acc[key] = String(value)
        return acc
      },
      {} as Record<string, string>
    )
  ).toString()
  const url = queryString ? `${endpoint}?${queryString}` : endpoint
  return apiRequest<T>(url, {
    method: 'GET',
  })
}

/**
 * POST request
 */
export const post = async <T = unknown>(endpoint: string, data: unknown = {}): Promise<T> => {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * PUT request
 */
export const put = async <T = unknown>(endpoint: string, data: unknown = {}): Promise<T> => {
  return apiRequest<T>(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

/**
 * PATCH request
 */
export const patch = async <T = unknown>(endpoint: string, data: unknown = {}): Promise<T> => {
  return apiRequest<T>(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

/**
 * DELETE request
 */
export const del = async <T = unknown>(endpoint: string): Promise<T> => {
  return apiRequest<T>(endpoint, {
    method: 'DELETE',
  })
}


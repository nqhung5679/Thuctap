/**
 * Base API service
 * Handles common API operations and configuration
 */

import { API_ENDPOINTS, STORAGE_KEYS } from '../shared/constants'
import { getStorageItem, removeStorageItem } from '../shared/utils'
import { parseJSON, isSuccessResponse, handleApiError } from '../shared/utils/http'

/**
 * Get base URL for API requests
 * @returns {string} Base API URL
 */
export const getBaseURL = () => {
  return API_ENDPOINTS.BASE_URL
}

/**
 * Get default headers for API requests
 * @returns {Object} Default headers
 */
export const getDefaultHeaders = () => {
  const headers = {
    'Content-Type': 'application/json',
  }

  const token = getStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

/**
 * Make API request
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise<*>} API response data
 */
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${getBaseURL()}${endpoint}`
  const config = {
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

    return await parseJSON(response)
  } catch (error) {
    console.error('API request error:', error)
    throw error
  }
}

/**
 * GET request
 * @param {string} endpoint - API endpoint
 * @param {Object} params - Query parameters
 * @returns {Promise<*>} API response data
 */
export const get = async (endpoint, params = {}) => {
  const queryString = new URLSearchParams(params).toString()
  const url = queryString ? `${endpoint}?${queryString}` : endpoint
  return apiRequest(url, {
    method: 'GET',
  })
}

/**
 * POST request
 * @param {string} endpoint - API endpoint
 * @param {Object} data - Request body
 * @returns {Promise<*>} API response data
 */
export const post = async (endpoint, data = {}) => {
  return apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

/**
 * PUT request
 * @param {string} endpoint - API endpoint
 * @param {Object} data - Request body
 * @returns {Promise<*>} API response data
 */
export const put = async (endpoint, data = {}) => {
  return apiRequest(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

/**
 * PATCH request
 * @param {string} endpoint - API endpoint
 * @param {Object} data - Request body
 * @returns {Promise<*>} API response data
 */
export const patch = async (endpoint, data = {}) => {
  return apiRequest(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

/**
 * DELETE request
 * @param {string} endpoint - API endpoint
 * @returns {Promise<*>} API response data
 */
export const del = async (endpoint) => {
  return apiRequest(endpoint, {
    method: 'DELETE',
  })
}


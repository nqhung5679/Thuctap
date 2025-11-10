/**
 * HTTP utility functions
 */

/**
 * Parse JSON response
 */
export const parseJSON = async <T = unknown>(response: Response): Promise<T | null> => {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as T
  } catch (error) {
    console.error('Error parsing JSON:', error)
    return null
  }
}

/**
 * Check if response is successful
 */
export const isSuccessResponse = (response: Response): boolean => {
  return response.ok && response.status >= 200 && response.status < 300
}

/**
 * Handle API error
 */
export interface ApiError extends Error {
  status?: number
  data?: unknown
}

export const handleApiError = async (response: Response): Promise<ApiError> => {
  const errorData = await parseJSON(response)
  const error = new Error(
    (errorData as { message?: string })?.message ||
      `HTTP ${response.status}: ${response.statusText}`
  ) as ApiError
  error.status = response.status
  error.data = errorData
  return error
}


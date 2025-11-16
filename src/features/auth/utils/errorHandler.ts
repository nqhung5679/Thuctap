/**
 * Error handling utilities for authentication
 */

interface ApiError {
  data?: {
    message?: string
  }
  message?: string
}

/**
 * Extract error message from API error
 */
export const getErrorMessage = (error: unknown, defaultMessage: string): string => {
  if (!error) return defaultMessage

  const apiError = error as ApiError
  return apiError?.data?.message || apiError?.message || defaultMessage
}


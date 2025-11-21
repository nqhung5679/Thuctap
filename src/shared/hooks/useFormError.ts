// 1. React imports
import { useCallback } from 'react'

// 2. Third-party libraries
import { message } from 'antd'

// 3. Types
interface ApiError {
  data?: {
    message?: string
    error?: {
      message?: string
    }
  }
  message?: string
}

interface UseFormErrorReturn {
  handleError: (error: unknown, defaultMessage: string) => void
  showSuccess: (content: string, duration?: number) => void
  showError: (content: string, duration?: number) => void
}

/**
 * useFormError Hook
 * Hook để xử lý error và success messages thống nhất
 * 
 * @example
 * const { handleError, showSuccess } = useFormError()
 * 
 * try {
 *   await submitForm()
 *   showSuccess('Success message')
 * } catch (error) {
 *   handleError(error, 'Default error message')
 * }
 */
function useFormError(): UseFormErrorReturn {
  const handleError = useCallback((error: unknown, defaultMessage: string): void => {
    if (!error) {
      message.error(defaultMessage)
      return
    }

    const apiError = error as ApiError
    let errorMessage = defaultMessage

    // Xử lý định dạng lỗi ApiResponse
    if (apiError.data) {
      if (apiError.data.error?.message) {
        errorMessage = apiError.data.error.message
      } else if (apiError.data.message) {
        errorMessage = apiError.data.message
      }
    } else if (apiError.message) {
      errorMessage = apiError.message
    }

    message.error(errorMessage)
  }, [])

  const showSuccess = useCallback((content: string, duration: number = 3): void => {
    message.success({
      content,
      duration,
    })
  }, [])

  const showError = useCallback((content: string, duration: number = 3): void => {
    message.error({
      content,
      duration,
    })
  }, [])

  return {
    handleError,
    showSuccess,
    showError,
  }
}

export default useFormError



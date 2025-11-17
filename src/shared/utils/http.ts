/**
 * HTTP utility helpers (TypeScript)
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

export const isSuccessResponse = (response: Response): boolean => !!response && response.ok === true

export const handleApiError = async (response: Response): Promise<Error & { status?: number; data?: unknown }> => {
  const errorData = await parseJSON<unknown>(response)
  const error = new Error((errorData as any)?.message || `HTTP ${response.status}: ${response.statusText}`) as Error & {
    status?: number
    data?: unknown
  }
  error.status = response.status
  error.data = errorData ?? undefined
  return error
}

export const joinURL = (base: string, path?: string): string => {
  if (!path) return base
  if (/^https?:\/\//i.test(path)) return path
  const baseTrim = base.endsWith('/') ? base.slice(0, -1) : base
  const pathTrim = path.startsWith('/') ? path : `/${path}`
  return `${baseTrim}${pathTrim}`
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code?: number
    message?: string
  }
}

export const unwrapApiResponse = <T>(response: ApiResponse<T>): T => {
  if (!response.success) {
    throw new Error(response.error?.message || 'API request failed')
  }
  // data can be null for success responses (e.g., 204 No Content equivalent)
  return response.data as T
}
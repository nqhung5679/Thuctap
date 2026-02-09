import { API_ENDPOINTS, STORAGE_KEYS, HTTP_STATUS } from '../shared/constants'
import { getStorageItem, removeStorageItem } from '../shared/utils'
import { parseJSON, isSuccessResponse, handleApiError, joinURL } from '../shared/utils/http'

export const getBaseURL = (): string => API_ENDPOINTS.BASE_URL

type ApiOptions = RequestInit & { skipAuth?: boolean }

const buildHeaders = (extra: Record<string, string> = {}, skipAuth = false): HeadersInit => {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...extra,
  }
  if (!skipAuth) {
    const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
    const tokenType = getStorageItem<string>(STORAGE_KEYS.TOKEN_TYPE) || 'Bearer'
    if (token) headers.Authorization = `${tokenType} ${token}`
  }
  return headers
}

export const apiRequest = async <T = unknown>(endpoint: string, options: ApiOptions = {}): Promise<T> => {
  const url = joinURL(getBaseURL(), endpoint)
  const { headers, body, skipAuth, ...rest } = options

  const init: RequestInit = {
    method: 'GET',
    credentials: 'omit',
    ...rest,
    headers: buildHeaders((headers as Record<string, string>) || {}, skipAuth),
  }

  if (body != null) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body)
  }

  try {
    const response = await fetch(url, init)

    // 1. Xử lý trường hợp thành công
    if (isSuccessResponse(response)) {
      if (response.status === HTTP_STATUS.NO_CONTENT) return null as T
      return (await parseJSON<T>(response)) as T
    }

    // 2. Xử lý trường hợp lỗi (4xx, 5xx)
    
    // Xử lý 401: Nếu skipAuth hoặc không có token, trả về null (cho public access)
    // Nếu có token nhưng bị 401, xóa token và retry với skipAuth = true
    if (response.status === HTTP_STATUS.UNAUTHORIZED) {
      if (skipAuth) {
        // Public access - trả về null thay vì throw error
        // Backend đã cho phép public access, nhưng vẫn có thể trả về 401
        // Frontend sẽ xử lý gracefully bằng cách trả về null
        return null as T
      } else {
        // Kiểm tra xem có token không
        const hadToken = Boolean(getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN))
        
        if (hadToken) {
          // Có token nhưng bị 401 (token hết hạn hoặc không hợp lệ)
          // Xóa token và retry với skipAuth = true để thử public access
          removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
          removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
          removeStorageItem(STORAGE_KEYS.EXPIRES_AT)
          
          // Retry với skipAuth = true để thử public access
          const retryInit: RequestInit = {
            ...init,
            headers: buildHeaders((headers as Record<string, string>) || {}, true),
          }
          const retryResponse = await fetch(url, retryInit)
          
          if (isSuccessResponse(retryResponse)) {
            if (retryResponse.status === HTTP_STATUS.NO_CONTENT) return null as T
            return (await parseJSON<T>(retryResponse)) as T
          }
          
          // Nếu retry vẫn 401, trả về null cho public access
          if (retryResponse.status === HTTP_STATUS.UNAUTHORIZED) {
            return null as T
          }
          
          // Nếu retry có lỗi khác, xử lý như bình thường
          let retryErrorData = null
          try {
            retryErrorData = await retryResponse.json()
          } catch {
            // Nếu không phải JSON, bỏ qua
          }
          
          const retryError: any = new Error(`HTTP ${retryResponse.status}`)
          retryError.response = {
            status: retryResponse.status,
            statusText: retryResponse.statusText,
            data: retryErrorData,
          }
          throw retryError
        } else {
          // Không có token và nhận 401 - xử lý như public access
          // Backend có thể cho phép public access nhưng vẫn trả về 401
          // Frontend sẽ xử lý gracefully bằng cách trả về null
          return null as T
        }
      }
    }

    // --- FIX QUAN TRỌNG ---
    // Cố gắng đọc JSON body từ response lỗi để lấy message chi tiết từ Backend
    let errorData = null
    try {
      errorData = await response.json()
    } catch {
      // Nếu không phải JSON (ví dụ HTML error 500), bỏ qua
    }

    // Tạo object lỗi có cấu trúc giống Axios để RegisterForm dễ đọc
    // Cấu trúc: err.response.data
    const error: any = new Error(`HTTP ${response.status}`)
    error.response = {
      status: response.status,
      statusText: response.statusText,
      data: errorData, // Chứa { error: { message: "error.user.email_taken" } }
    }
    
    throw error
    // --- HẾT PHẦN FIX ---

  } catch (error) {
    // Nếu lỗi là do network failure (không connect được server)
    // hoặc lỗi do ta vừa ném ra ở trên, throw tiếp ra ngoài
    throw error
  }
}

export const get = async <T = unknown>(
  endpoint: string, 
  params?: Record<string, string | number | boolean | undefined | null>,
  options?: ApiOptions
): Promise<T> => {
  let ep = endpoint
  if (params && typeof params === 'object') {
    const url = new URL(joinURL(getBaseURL(), endpoint))
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.append(k, String(v))
    })
    ep = url.toString()
  }
  return apiRequest<T>(ep, { method: 'GET', ...options })
}

export const post = async <T = unknown>(endpoint: string, data?: unknown): Promise<T> => {
  return apiRequest<T>(endpoint, { method: 'POST', body: data as BodyInit })
}

export const put = async <T = unknown>(endpoint: string, data?: unknown): Promise<T> => {
  return apiRequest<T>(endpoint, { method: 'PUT', body: data as BodyInit })
}

export const del = async <T = unknown>(endpoint: string): Promise<T> => {
  return apiRequest<T>(endpoint, { method: 'DELETE' })
}
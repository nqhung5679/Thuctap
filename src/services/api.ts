/**
 * Base API service (TypeScript)
 */

import { API_ENDPOINTS, STORAGE_KEYS, HTTP_STATUS } from '../shared/constants'
import { getStorageItem, removeStorageItem } from '../shared/utils'
import { parseJSON, isSuccessResponse, handleApiError, joinURL } from '../shared/utils/http'

export const getBaseURL = (): string => API_ENDPOINTS.BASE_URL

type ApiOptions = RequestInit & { skipAuth?: boolean }

const buildHeaders = (extra: Record<string, string> = {}): HeadersInit => {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...extra,
  }
  const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
  const tokenType = getStorageItem<string>(STORAGE_KEYS.TOKEN_TYPE) || 'Bearer'
  if (token) headers.Authorization = `${tokenType} ${token}`
  return headers
}

export const apiRequest = async <T = unknown>(endpoint: string, options: ApiOptions = {}): Promise<T> => {
  const url = joinURL(getBaseURL(), endpoint)
  const { headers, body, skipAuth, ...rest } = options

  const init: RequestInit = {
    method: 'GET',
    credentials: 'omit',
    ...rest,
    headers: buildHeaders((headers as Record<string, string>) || {}),
  }

  if (body != null) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body)
  }

  const response = await fetch(url, init)

  if (isSuccessResponse(response)) {
    if (response.status === HTTP_STATUS.NO_CONTENT) return null as T
    return (await parseJSON<T>(response)) as T
  }

  if (response.status === HTTP_STATUS.UNAUTHORIZED && !skipAuth) {
    removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
    removeStorageItem(STORAGE_KEYS.EXPIRES_AT)
  }

  throw await handleApiError(response)
}

export const get = async <T = unknown>(endpoint: string, params?: Record<string, string | number | boolean | undefined | null>): Promise<T> => {
  let ep = endpoint
  if (params && typeof params === 'object') {
    const url = new URL(joinURL(getBaseURL(), endpoint))
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.append(k, String(v))
    })
    ep = url.toString()
  }
  return apiRequest<T>(ep, { method: 'GET' })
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

/**
 * Authentication service (TypeScript)
 */
import { get, post } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { setStorageItem, removeStorageItem, getStorageItem } from '@/shared/utils'
import { unwrapApiResponse, type ApiResponse } from '@/shared/utils/http'

export type RoleName = string

export interface AuthUser {
  id: number | string
  email: string
  firstName?: string
  lastName?: string
  avatarUrl?: string
  bio?: string
  active?: boolean
  roleNames?: RoleName[]
}

export interface AuthResponse {
  tokenType?: string
  accessToken?: string
  refreshToken?: string
  expiresIn?: number
  user?: AuthUser
}

const persistAuth = (payload: AuthResponse): void => {
  const tokenType = payload?.tokenType || 'Bearer'
  const accessToken = payload?.accessToken || ''
  const refreshToken = payload?.refreshToken || ''
  const expiresIn = payload?.expiresIn
  const now = Date.now()

  let expiresAt: number | null = null
  if (typeof expiresIn === 'number' && Number.isFinite(expiresIn)) {
    expiresAt = expiresIn >= 1e12 ? expiresIn : now + expiresIn * 1000
    setStorageItem<number>(STORAGE_KEYS.EXPIRES_AT, expiresAt)
  }

  if (accessToken) setStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN, accessToken)
  if (refreshToken) setStorageItem<string>(STORAGE_KEYS.REFRESH_TOKEN, refreshToken)
  if (tokenType) setStorageItem<string>(STORAGE_KEYS.TOKEN_TYPE, tokenType)
  if (payload?.user) setStorageItem<AuthUser>(STORAGE_KEYS.USER, payload.user)
}

export const login = (credentials: {
  email: string
  password: string
  remember?: boolean
}): Promise<AuthResponse> => {
  return post<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.LOGIN, credentials).then((response) => {
    const data = unwrapApiResponse(response)
    persistAuth(data)
    return data
  })
}

export const register = (payload: {
  email: string
  password: string
  firstName?: string
  lastName?: string
}): Promise<AuthResponse> => {
  return post<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.REGISTER, payload).then((response) => {
    const data = unwrapApiResponse(response)
    if (data?.accessToken) persistAuth(data)
    return data
  })
}

export const loginWithGoogle = (): void => {
  const base = API_ENDPOINTS.BASE_URL
  const path = API_ENDPOINTS.AUTH.GOOGLE_LOGIN
  const redirectUri = window.location.origin
  const url = `${base.replace(/\/$/, '')}${path}?redirect_uri=${encodeURIComponent(redirectUri)}`
  window.location.assign(url)
}

export const forgotPassword = (payload: { email: string }): Promise<unknown> => {
  return post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload)
}

export const logout = (): Promise<void> => {
  const refreshToken = getStorageItem<string>(STORAGE_KEYS.REFRESH_TOKEN)

  const cleanup = () => {
    removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
    removeStorageItem(STORAGE_KEYS.EXPIRES_AT)
    removeStorageItem(STORAGE_KEYS.USER)
  }

  if (refreshToken) {
    return post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken })
      .catch((error) => {
        console.error('Logout API error:', error)
      })
      .then(() => {
        // Đảm bảo promise trả về void
      })
      .finally(() => {
        cleanup()
      })
  } else {
    cleanup()
    return Promise.resolve()
  }
}

export const getCurrentUser = (): AuthUser | null => getStorageItem<AuthUser>(STORAGE_KEYS.USER)

export interface UserProfileResponse {
  id: number
  email: string
  firstName: string
  lastName: string
  avatarUrl?: string
  bio?: string
  active?: boolean
  roleNames?: string[]
}

export const getProfile = (): Promise<UserProfileResponse> => {
  return get<ApiResponse<UserProfileResponse>>(API_ENDPOINTS.AUTH.PROFILE).then((response) => {
    const data = unwrapApiResponse(response)
    const user: AuthUser = {
      id: data.id,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      avatarUrl: data.avatarUrl,
      bio: data.bio,
      active: data.active,
      roleNames: data.roleNames,
    }
    setStorageItem<AuthUser>(STORAGE_KEYS.USER, user)
    return data
  })
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export const changePassword = (payload: ChangePasswordRequest): Promise<void> => {
  return post<ApiResponse<null>>(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, payload).then((response) => {
    unwrapApiResponse(response)
  })
}

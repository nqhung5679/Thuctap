/**
 * Authentication service (TypeScript)
 */
import { get, post } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { setStorageItem, removeStorageItem, getStorageItem } from '@/shared/utils'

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

export const login = async (credentials: {
  email: string
  password: string
  remember?: boolean
}): Promise<AuthResponse> => {
  const response = await post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials)
  persistAuth(response)
  return response
}

export const register = async (payload: {
  email: string
  password: string
  firstName?: string
  lastName?: string
}): Promise<AuthResponse> => {
  const response = await post<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, payload)
  if (response?.accessToken) persistAuth(response)
  return response
}

export const loginWithGoogle = (): void => {
  const base = API_ENDPOINTS.BASE_URL
  const path = API_ENDPOINTS.AUTH.GOOGLE_LOGIN
  const redirectUri = window.location.origin
  const url = `${base.replace(/\/$/, '')}${path}?redirect_uri=${encodeURIComponent(redirectUri)}`
  window.location.assign(url)
}

export const forgotPassword = async (payload: { email: string }): Promise<unknown> => {
  return post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload)
}

export const logout = async (): Promise<void> => {
  removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
  removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
  removeStorageItem(STORAGE_KEYS.EXPIRES_AT)
  removeStorageItem(STORAGE_KEYS.USER)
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

export const getProfile = async (): Promise<UserProfileResponse> => {
  const response = await get<UserProfileResponse>(API_ENDPOINTS.AUTH.PROFILE)
  // Update local storage with fresh user data
  if (response) {
    const user: AuthUser = {
      id: response.id,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      avatarUrl: response.avatarUrl,
      bio: response.bio,
      active: response.active,
      roleNames: response.roleNames,
    }
    setStorageItem<AuthUser>(STORAGE_KEYS.USER, user)
  }
  return response
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export const changePassword = async (payload: ChangePasswordRequest): Promise<void> => {
  await post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, payload)
  // API returns 204 No Content on success
}

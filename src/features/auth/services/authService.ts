/**
 * Authentication service (TypeScript)
 */
import { post } from '@/services/api'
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
  // Mock test account for frontend development
  if (credentials.email === 'qnhu@gmail.com' && credentials.password === 'Qnhu123!') {
    const mockResponse: AuthResponse = {
      tokenType: 'Bearer',
      accessToken: 'mock_access_token_' + Date.now(),
      refreshToken: 'mock_refresh_token_' + Date.now(),
      expiresIn: 3600, // 1 hour
      user: {
        id: 'mock_user_id',
        email: 'qnhu@gmail.com',
        firstName: 'Quynh',
        lastName: 'Nhu',
        active: true,
        roleNames: ['USER']
      }
    }
    persistAuth(mockResponse)
    return mockResponse
  }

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

/**
 * Authentication service
 * Xử lý các API calls liên quan đến xác thực
 */

import { post } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { setStorageItem, removeStorageItem, getStorageItem } from '@/shared/utils'
import type { LoginCredentials, RegisterData, AuthResponse } from '../types'

/**
 * Demo account credentials
 * Tài khoản demo để test ứng dụng
 */
const DEMO_ACCOUNT = {
  email: 'demo@roadmap.com',
  password: 'Demo123!@#',
  user: {
    id: 'demo-user-001',
    email: 'demo@roadmap.com',
    firstName: 'Demo',
    lastName: 'User',
    bio: 'Software developer passionate about building great products.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
} as const

/**
 * Đăng nhập user
 * 
 * @param credentials - Thông tin đăng nhập (email, password, remember)
 * @returns AuthResponse chứa accessToken, refreshToken và user info
 * @throws Error nếu đăng nhập thất bại
 */
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  try {
    // Demo account - bypass API call
    if (
      credentials.email.trim().toLowerCase() === DEMO_ACCOUNT.email.toLowerCase() &&
      credentials.password === DEMO_ACCOUNT.password
    ) {
      const demoResponse: AuthResponse = {
        accessToken: 'demo-access-token-' + Date.now(),
        refreshToken: 'demo-refresh-token-' + Date.now(),
        user: DEMO_ACCOUNT.user,
      }

      // Store tokens and user info
      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, demoResponse.accessToken)
      setStorageItem(STORAGE_KEYS.REFRESH_TOKEN, demoResponse.refreshToken)
      setStorageItem(STORAGE_KEYS.USER_INFO, demoResponse.user)

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500))

      return demoResponse
    }

    // Real API call for other accounts
    const response = await post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, credentials)

    // Store tokens and user info
    if (response.accessToken) {
      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, response.accessToken)
    }
    if (response.refreshToken) {
      setStorageItem(STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken)
    }
    if (response.user) {
      setStorageItem(STORAGE_KEYS.USER_INFO, response.user)
    }

    return response
  } catch (error) {
    console.error('Login error:', error)
    throw error
  }
}

/**
 * Đăng nhập với tài khoản demo
 * 
 * @returns AuthResponse chứa accessToken, refreshToken và user info
 */
export const loginAsDemo = async (): Promise<AuthResponse> => {
  return login({
    email: DEMO_ACCOUNT.email,
    password: DEMO_ACCOUNT.password,
    remember: false,
  })
}

/**
 * Đăng xuất user
 * Xóa tokens và user info khỏi localStorage
 */
export const logout = async (): Promise<void> => {
  try {
    // Call logout API if needed
    // await post(API_ENDPOINTS.AUTH.LOGOUT)
  } catch (error) {
    console.error('Logout API error:', error)
  } finally {
    // Always clear local storage
    removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
    removeStorageItem(STORAGE_KEYS.USER_INFO)
  }
}

/**
 * Đăng ký user mới
 * 
 * @param userData - Thông tin đăng ký (email, password, firstName, lastName)
 * @returns AuthResponse chứa accessToken, refreshToken và user info (nếu auto-login)
 * @throws Error nếu đăng ký thất bại
 */
export const register = async (userData: RegisterData): Promise<AuthResponse> => {
  try {
    const response = await post<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, userData)

    // Store tokens and user info if registration includes auto-login
    if (response.accessToken) {
      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, response.accessToken)
    }
    if (response.refreshToken) {
      setStorageItem(STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken)
    }
    if (response.user) {
      setStorageItem(STORAGE_KEYS.USER_INFO, response.user)
    }

    return response
  } catch (error) {
    console.error('Register error:', error)
    throw error
  }
}

/**
 * Đăng nhập bằng Google OAuth
 * 
 * @param token - Google OAuth token
 * @returns AuthResponse chứa accessToken, refreshToken và user info
 * @throws Error nếu đăng nhập thất bại
 */
export const loginWithGoogle = async (token: string): Promise<AuthResponse> => {
  try {
    const response = await post<AuthResponse>(API_ENDPOINTS.AUTH.GOOGLE_LOGIN, { token })

    // Store tokens and user info
    if (response.accessToken) {
      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, response.accessToken)
    }
    if (response.refreshToken) {
      setStorageItem(STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken)
    }
    if (response.user) {
      setStorageItem(STORAGE_KEYS.USER_INFO, response.user)
    }

    return response
  } catch (error) {
    console.error('Google login error:', error)
    throw error
  }
}

/**
 * Yêu cầu reset mật khẩu
 * 
 * @param email - Email của user cần reset mật khẩu
 * @returns Object chứa message xác nhận
 * @throws Error nếu gửi email thất bại
 */
export const forgotPassword = async (email: string): Promise<{ message: string }> => {
  try {
    return await post<{ message: string }>(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email })
  } catch (error) {
    console.error('Forgot password error:', error)
    throw error
  }
}

/**
 * Reset mật khẩu với token
 * 
 * @param token - Token reset mật khẩu từ email
 * @param newPassword - Mật khẩu mới
 * @returns Object chứa message xác nhận
 * @throws Error nếu reset thất bại
 */
export const resetPassword = async (
  token: string,
  newPassword: string
): Promise<{ message: string }> => {
  try {
    return await post<{ message: string }>(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      token,
      newPassword,
    })
  } catch (error) {
    console.error('Reset password error:', error)
    throw error
  }
}

/**
 * Làm mới access token
 * Sử dụng refresh token để lấy access token mới
 * 
 * @returns Object chứa accessToken mới
 * @throws Error nếu refresh thất bại (sẽ xóa tokens)
 */
export const refreshToken = async (): Promise<{ accessToken: string }> => {
  try {
    const refreshTokenValue = getStorageItem<string>(STORAGE_KEYS.REFRESH_TOKEN)
    if (!refreshTokenValue) {
      throw new Error('No refresh token available')
    }

    const response = await post<{ accessToken: string }>(API_ENDPOINTS.AUTH.REFRESH, {
      refreshToken: refreshTokenValue,
    })

    if (response.accessToken) {
      setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, response.accessToken)
    }

    return response
  } catch (error) {
    console.error('Refresh token error:', error)
    // Clear tokens on refresh failure
    removeStorageItem(STORAGE_KEYS.ACCESS_TOKEN)
    removeStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
    throw error
  }
}


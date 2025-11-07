/**
 * Authentication service
 * Handles authentication-related API calls
 */

import { post } from '@/services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import { setStorageItem, removeStorageItem, getStorageItem } from '@/shared/utils'
import type { LoginCredentials, RegisterData, AuthResponse } from '../types'

/**
 * Login user
 */
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  try {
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
 * Logout user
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
 * Register new user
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
 * Login with Google OAuth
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
 * Request password reset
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
 * Reset password with token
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
 * Refresh access token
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


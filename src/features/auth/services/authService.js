/**
 * Authentication service
 * Handles authentication-related API calls
 */

import { post } from '../../../services/api'
import { API_ENDPOINTS, STORAGE_KEYS } from '../../../shared/constants'
import { setStorageItem, removeStorageItem, getStorageItem } from '../../../shared/utils'

/**
 * Login user
 * @param {Object} credentials - Login credentials
 * @param {string} credentials.email - User email
 * @param {string} credentials.password - User password
 * @returns {Promise<Object>} User data and tokens
 */
export const login = async (credentials) => {
  try {
    const response = await post(API_ENDPOINTS.AUTH.LOGIN, credentials)
    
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
 * @returns {Promise<void>}
 */
export const logout = async () => {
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
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User email
 * @param {string} userData.password - User password
 * @param {string} userData.firstName - User first name
 * @param {string} userData.lastName - User last name
 * @returns {Promise<Object>} User data and tokens
 */
export const register = async (userData) => {
  try {
    const response = await post(API_ENDPOINTS.AUTH.REGISTER, userData)
    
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
 * @param {string} token - Google OAuth token
 * @returns {Promise<Object>} User data and tokens
 */
export const loginWithGoogle = async (token) => {
  try {
    const response = await post(API_ENDPOINTS.AUTH.GOOGLE_LOGIN, { token })
    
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
 * @param {string} email - User email
 * @returns {Promise<Object>} Success message
 */
export const forgotPassword = async (email) => {
  try {
    return await post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email })
  } catch (error) {
    console.error('Forgot password error:', error)
    throw error
  }
}

/**
 * Reset password with token
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} Success message
 */
export const resetPassword = async (token, newPassword) => {
  try {
    return await post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { token, newPassword })
  } catch (error) {
    console.error('Reset password error:', error)
    throw error
  }
}

/**
 * Refresh access token
 * @returns {Promise<Object>} New tokens
 */
export const refreshToken = async () => {
  try {
    const refreshTokenValue = getStorageItem(STORAGE_KEYS.REFRESH_TOKEN)
    if (!refreshTokenValue) {
      throw new Error('No refresh token available')
    }
    
    const response = await post(API_ENDPOINTS.AUTH.REFRESH, {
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


import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import * as authService from '@/features/auth/services/authService'
import * as apiService from '@/services/api'
import * as storageUtils from '@/shared/utils'
import { API_ENDPOINTS, STORAGE_KEYS } from '@/shared/constants'
import type { AuthResponse, AuthUser } from '@/features/auth/services/authService'

vi.mock('@/services/api', () => ({
  post: vi.fn(),
  get: vi.fn(),
}))

vi.mock('@/shared/utils', () => ({
  setStorageItem: vi.fn(),
  getStorageItem: vi.fn(),
  removeStorageItem: vi.fn(),
}))

const mockAssign = vi.fn()

const setupWindowMock = () => {
  Object.defineProperty(window, 'location', {
    value: {
      assign: mockAssign,
      origin: 'http://localhost:3000',
    },
    writable: true,
  })
}

setupWindowMock()

describe('authService - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Unit: login Function', () => {
    const mockCredentials = {
      email: 'test@example.com',
      password: 'password123',
      remember: false,
    }

    const mockAuthResponse: AuthResponse = {
      tokenType: 'Bearer',
      accessToken: 'access-token-123',
      refreshToken: 'refresh-token-456',
      expiresIn: 3600,
      user: {
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      },
    }

    it('should call post API with correct endpoint and credentials', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      await authService.login(mockCredentials)

      expect(apiService.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.LOGIN, mockCredentials)
    })

    it('should persist auth data to storage on successful login', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      await authService.login(mockCredentials)

      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.ACCESS_TOKEN, 'access-token-123')
      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.REFRESH_TOKEN, 'refresh-token-456')
      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.TOKEN_TYPE, 'Bearer')
      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.USER, mockAuthResponse.user)
    })

    it('should calculate and store expiresAt when expiresIn is provided', async () => {
      const responseWithExpires = {
        ...mockAuthResponse,
        expiresIn: 3600, 
      }

      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: responseWithExpires,
      })

      await authService.login(mockCredentials)

      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(
        STORAGE_KEYS.EXPIRES_AT,
        expect.any(Number)
      )
    })

    it('should handle expiresIn as timestamp (>= 1e12)', async () => {
      const timestamp = Date.now() + 3600000 
      const responseWithTimestamp = {
        ...mockAuthResponse,
        expiresIn: timestamp,
      }

      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: responseWithTimestamp,
      })

      await authService.login(mockCredentials)

      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.EXPIRES_AT, timestamp)
    })

    it('should return AuthResponse on successful login', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      const result = await authService.login(mockCredentials)

      expect(result).toEqual(mockAuthResponse)
    })

    it('should handle login with remember option', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      await authService.login({ ...mockCredentials, remember: true })

      expect(apiService.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.LOGIN, {
        ...mockCredentials,
        remember: true,
      })
    })

    it('should throw error when API call fails', async () => {
      const error = new Error('Login failed')
      vi.mocked(apiService.post).mockRejectedValue(error)

      await expect(authService.login(mockCredentials)).rejects.toThrow('Login failed')
    })
  })

  describe('Unit: register Function', () => {
    const mockRegisterPayload = {
      email: 'newuser@example.com',
      password: 'password123',
      firstName: 'Jane',
      lastName: 'Smith',
    }

    const mockAuthResponse: AuthResponse = {
      accessToken: 'access-token-789',
      refreshToken: 'refresh-token-012',
      user: {
        id: 2,
        email: 'newuser@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
      },
    }

    it('should call post API with correct endpoint and payload', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      await authService.register(mockRegisterPayload)

      expect(apiService.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.REGISTER, mockRegisterPayload)
    })

    it('should persist auth data when accessToken is present', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      await authService.register(mockRegisterPayload)

      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.ACCESS_TOKEN, 'access-token-789')
      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.USER, mockAuthResponse.user)
    })

    it('should not persist auth data when accessToken is missing', async () => {
      const responseWithoutToken = {
        ...mockAuthResponse,
        accessToken: undefined,
      }

      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: responseWithoutToken,
      })

      await authService.register(mockRegisterPayload)

      expect(storageUtils.setStorageItem).not.toHaveBeenCalledWith(
        STORAGE_KEYS.ACCESS_TOKEN,
        expect.anything()
      )
    })

    it('should return AuthResponse on successful registration', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      const result = await authService.register(mockRegisterPayload)

      expect(result).toEqual(mockAuthResponse)
    })

    it('should handle registration without optional fields', async () => {
      const minimalPayload = {
        email: 'user@example.com',
        password: 'password123',
      }

      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: mockAuthResponse,
      })

      await authService.register(minimalPayload)

      expect(apiService.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.REGISTER, minimalPayload)
    })
  })

  describe('Unit: logout Function', () => {
    it('should call post API with refreshToken when refreshToken exists', async () => {
      const mockRefreshToken = 'refresh-token-123'
      vi.mocked(storageUtils.getStorageItem).mockReturnValue(mockRefreshToken)
      vi.mocked(apiService.post).mockResolvedValue({ success: true })

      await authService.logout()

      expect(apiService.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.LOGOUT, {
        refreshToken: mockRefreshToken,
      })
    })

    it('should cleanup storage after successful logout', async () => {
      const mockRefreshToken = 'refresh-token-123'
      vi.mocked(storageUtils.getStorageItem).mockReturnValue(mockRefreshToken)
      vi.mocked(apiService.post).mockResolvedValue({ success: true })

      await authService.logout()

      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.ACCESS_TOKEN)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.REFRESH_TOKEN)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.EXPIRES_AT)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.USER)
    })

    it('should cleanup storage even when API call fails', async () => {
      const mockRefreshToken = 'refresh-token-123'
      vi.mocked(storageUtils.getStorageItem).mockReturnValue(mockRefreshToken)
      vi.mocked(apiService.post).mockRejectedValue(new Error('API Error'))

      await authService.logout()

      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.ACCESS_TOKEN)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.REFRESH_TOKEN)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.EXPIRES_AT)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.USER)
    })

    it('should cleanup storage immediately when no refreshToken exists', async () => {
      vi.mocked(storageUtils.getStorageItem).mockReturnValue(null)

      await authService.logout()

      expect(apiService.post).not.toHaveBeenCalled()
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.ACCESS_TOKEN)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.REFRESH_TOKEN)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.EXPIRES_AT)
      expect(storageUtils.removeStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.USER)
    })

    it('should return void promise', async () => {
      vi.mocked(storageUtils.getStorageItem).mockReturnValue(null)

      const result = await authService.logout()

      expect(result).toBeUndefined()
    })
  })

  describe('Unit: getCurrentUser Function', () => {
    it('should return user from storage when user exists', () => {
      const mockUser: AuthUser = {
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      }

      vi.mocked(storageUtils.getStorageItem).mockReturnValue(mockUser)

      const result = authService.getCurrentUser()

      expect(result).toEqual(mockUser)
      expect(storageUtils.getStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.USER)
    })

    it('should return null when no user in storage', () => {
      vi.mocked(storageUtils.getStorageItem).mockReturnValue(null)

      const result = authService.getCurrentUser()

      expect(result).toBeNull()
    })
  })

  describe('Unit: getProfile Function', () => {
    const mockProfileResponse = {
      id: 1,
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
      avatarUrl: 'https://example.com/avatar.jpg',
      bio: 'Test bio',
      active: true,
      roleNames: ['user'],
    }

    it('should call get API with correct endpoint', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: true,
        data: mockProfileResponse,
      })

      await authService.getProfile()

      expect(apiService.get).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.PROFILE)
    })

    it('should transform profile response to AuthUser and store it', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: true,
        data: mockProfileResponse,
      })

      await authService.getProfile()

      const expectedUser: AuthUser = {
        id: mockProfileResponse.id,
        email: mockProfileResponse.email,
        firstName: mockProfileResponse.firstName,
        lastName: mockProfileResponse.lastName,
        avatarUrl: mockProfileResponse.avatarUrl,
        bio: mockProfileResponse.bio,
        active: mockProfileResponse.active,
        roleNames: mockProfileResponse.roleNames,
      }

      expect(storageUtils.setStorageItem).toHaveBeenCalledWith(STORAGE_KEYS.USER, expectedUser)
    })

    it('should return profile response', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: true,
        data: mockProfileResponse,
      })

      const result = await authService.getProfile()

      expect(result).toEqual(mockProfileResponse)
    })

    it('should handle profile without optional fields', async () => {
      const minimalProfile = {
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      }

      vi.mocked(apiService.get).mockResolvedValue({
        success: true,
        data: minimalProfile,
      })

      const result = await authService.getProfile()

      expect(result).toEqual(minimalProfile)
    })
  })

  describe('Unit: changePassword Function', () => {
    const mockChangePasswordRequest = {
      oldPassword: 'oldPassword123',
      newPassword: 'newPassword456',
    }

    it('should call post API with correct endpoint and payload', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: null,
      })

      await authService.changePassword(mockChangePasswordRequest)

      expect(apiService.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, mockChangePasswordRequest)
    })

    it('should return void on successful password change', async () => {
      vi.mocked(apiService.post).mockResolvedValue({
        success: true,
        data: null,
      })

      const result = await authService.changePassword(mockChangePasswordRequest)

      expect(result).toBeUndefined()
    })

    it('should throw error when API call fails', async () => {
      const error = new Error('Change password failed')
      vi.mocked(apiService.post).mockRejectedValue(error)

      await expect(authService.changePassword(mockChangePasswordRequest)).rejects.toThrow('Change password failed')
    })
  })

  describe('Unit: forgotPassword Function', () => {
    const mockForgotPasswordPayload = {
      email: 'test@example.com',
    }

    it('should call post API with correct endpoint and payload', async () => {
      vi.mocked(apiService.post).mockResolvedValue({ success: true })

      await authService.forgotPassword(mockForgotPasswordPayload)

      expect(apiService.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, mockForgotPasswordPayload)
    })

    it('should return API response', async () => {
      const mockResponse = { success: true, message: 'Email sent' }
      vi.mocked(apiService.post).mockResolvedValue(mockResponse)

      const result = await authService.forgotPassword(mockForgotPasswordPayload)

      expect(result).toEqual(mockResponse)
    })
  })

  describe('Unit: loginWithGoogle Function', () => {
    beforeEach(() => {
      mockAssign.mockClear()
    })

    it('should construct correct Google login URL', () => {
      authService.loginWithGoogle()

      expect(mockAssign).toHaveBeenCalledWith(
        expect.stringContaining(API_ENDPOINTS.AUTH.GOOGLE_LOGIN)
      )
    })

    it('should include redirect_uri in URL', () => {
      authService.loginWithGoogle()

      expect(mockAssign).toHaveBeenCalledWith(
        expect.stringContaining('redirect_uri=')
      )
    })

    it('should encode redirect_uri properly', () => {
      authService.loginWithGoogle()

      expect(mockAssign).toHaveBeenCalledWith(
        expect.stringContaining(encodeURIComponent(window.location.origin))
      )
    })

    it('should handle base URL with trailing slash', () => {
      authService.loginWithGoogle()

      expect(mockAssign).toHaveBeenCalledWith(
        expect.not.stringMatching(/([^:]\/)\//) 
      )
    })

    it('should handle base URL without trailing slash', () => {
      authService.loginWithGoogle()

      expect(mockAssign).toHaveBeenCalledWith(
        expect.stringMatching(/\/oauth2\/authorize\/google/)
      )
    })
  })
})
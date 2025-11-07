/**
 * Authentication Types
 * Type definitions for authentication feature
 */

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role?: string
  avatar?: string
  createdAt?: string
  updatedAt?: string
}

export interface LoginCredentials {
  email: string
  password: string
  remember?: boolean
}

export interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken?: string
  user: User
}

export interface LoginFormProps {
  onSuccess?: (response: AuthResponse) => void
  onError?: (error: unknown) => void
  onSwitchToRegister?: () => void
  onForgotPassword?: () => void
}

export interface RegisterFormProps {
  onSuccess?: (response: AuthResponse) => void
  onError?: (error: unknown) => void
  onSwitchToLogin?: () => void
}

export interface ForgotPasswordFormProps {
  onSuccess?: () => void
  onError?: (error: unknown) => void
  onSwitchToLogin?: () => void
}

export interface AuthPageProps {
  onLoginSuccess?: (response: AuthResponse) => void
}

export type AuthMode = 'login' | 'register' | 'forgotPassword'


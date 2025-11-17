/**
 * Authentication Types
 * Type definitions for authentication feature
 */

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  bio?: string
  avatar?: string
  avatarUrl?: string
  createdAt?: string
  updatedAt?: string
  roleNames?: string[]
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

export interface Props {
  onSuccess?: (res: unknown) => void
  onError?: (err: unknown) => void
  onSwitchToLogin?: () => void
}

export interface ForgotFields {
  email: string
}
export type AuthMode = 'login' | 'register' | 'forgotPassword'


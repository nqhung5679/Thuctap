/**
 * Application constants
 */

// API endpoints
export const API_ENDPOINTS = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  AUTH: {
    LOGIN: '/api/v1/users/login',
    REGISTER: '/api/v1/users/register',
    LOGOUT: '/api/v1/users/logout',
    REFRESH: '/api/v1/users/refresh',
    FORGOT_PASSWORD: '/api/v1/users/forgot-password',
    RESET_PASSWORD: '/api/v1/users/reset-password',
    GOOGLE_LOGIN: '/oauth2/authorize/google',
    PROFILE: '/api/v1/users/profile',
    CHANGE_PASSWORD: '/api/v1/users/change-password',
  },
} as const

// Route paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  USER: {
    DASHBOARD: '/user/dashboard',
    PROFILE: '/user/profile',
    RESOURCES: '/user/resources',
    SUPPORT: '/user/support',
  },
  // Legacy routes (for backward compatibility)
  DASHBOARD: '/user/dashboard',
  PROFILE: '/user/profile',
  RESOURCES: '/user/resources',
  SUPPORT: '/user/support',
} as const

// Storage keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  TOKEN_TYPE: 'token_type',
  EXPIRES_AT: 'expires_at',
  USER: 'auth_user'
} as const

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: ['10', '20', '50', '100'],
} as const


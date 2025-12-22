/**
 * Application constants
 */

// API endpoints
export const API_ENDPOINTS = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8386',
  AUTH: {
    LOGIN: '/api/users/login',
    REGISTER: '/api/users/register',
    LOGOUT: '/api/users/logout',
    REFRESH: '/api/users/refresh-login',
    FORGOT_PASSWORD: '/api/users/forgot-password',
    RESET_PASSWORD: '/api/users/reset-password',
    GOOGLE_LOGIN: '/oauth2/authorize/google',
    PROFILE: '/api/users/profile',
    CHANGE_PASSWORD: '/api/users/change-password',
  },
  ROADMAP: {
    LIST: '/api/roadmaps',
    SEARCH: '/api/search',
    GET_BY_ID: '/api/roadmaps/:id',
    GET_JSON: '/api/roadmaps/:id/json',
    GET_NODES: '/api/roadmaps/:id/nodes',
    LIST_ROADMAPS_LINK: '/api/roadmaps/list-roadmaps-link',
    BUILDER: {
      GET: '/api/roadmaps/:id/builder',
      SELECT_ROADMAP_LINK: '/api/roadmaps/:id/builder/nodes/:nodeKey/roadmap-link/:linkRoadmapId/select',
    },
  },
  TAG: {
    LIST: '/api/tags',
    GET_BY_ID: '/api/tags/:id',
    CREATE: '/api/tags',
    UPDATE: '/api/tags/:id',
    DELETE: '/api/tags/:id',
  },
  CATEGORY: {
    LIST: '/api/categories',
  },
  COMMENT: {
    BASE: '/api/comments',
    COUNT_ROADMAP: '/api/comments/count/roadmap',
    COUNT_NODE: '/api/comments/count/node',
  },
  UPLOAD: {
    UPLOAD: '/api/upload/:bucket',
  },
  ASSESSMENT: {
    OVERVIEW: '/api/roadmaps/:roadmapId/assessments/:assessmentId/overview',
    // Backend endpoints (match với ApiSessionController)
    START_SESSION: '/api/roadmaps/:roadmapId/sessions',
    GET_SESSION_EXAM: '/api/roadmaps/:roadmapId/sessions/:sessionId/exam',
    SUBMIT_SESSION: '/api/roadmaps/:roadmapId/sessions/:sessionId/submit',
    GET_SESSION_RESULT: '/api/roadmaps/:roadmapId/sessions/:sessionId',
    // History endpoints (chưa có ở backend, giữ lại để tương lai)
    HISTORY: '/api/sessions/history',
    HISTORY_DETAIL: '/api/sessions/history/:session_id',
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
    ROADMAP_VIEW: '/user/roadmap/:id',
    TAGS: '/user/tags',
    ASSESSMENT_PAGE: '/user/assessment/:id',
    ASSESSMENT_RESULT: '/user/assessment/:id/result',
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
  USER: 'auth_user',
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

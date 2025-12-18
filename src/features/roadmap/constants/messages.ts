export const ROADMAP_MESSAGES = {
  LOADING: 'Đang tải roadmap...',
  ERROR_TITLE: 'Lỗi',
  NO_DATA_TITLE: 'Content is being updated',
  NO_DATA_DESCRIPTION: 'This roadmap is currently being compiled and will be launched soon. Please come back later!',
  ID_REQUIRED: 'Roadmap ID is required',
  INVALID_ID: 'Invalid roadmap ID',
  LOAD_FAILED: 'Failed to load roadmap',
  FORBIDDEN_TITLE: 'Không có quyền truy cập',
  FORBIDDEN_DESCRIPTION: 'Bạn không có quyền xem roadmap này. Vui lòng đăng nhập hoặc liên hệ quản trị viên.',
  NODE_DEFAULT_LABEL: {
    PARENT: 'Name',
    CHILD: 'Sub name',
  },
  CLOSE_BUTTON: '×',
} as const

export const ROADMAP_DEFAULTS = {
  PER_PAGE: 10,
  PAGE: 1,
} as const


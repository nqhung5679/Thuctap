// Category colors mapping
export const CATEGORY_COLORS: Record<string, string> = {
  Frontend: '#1890ff',
  Backend: '#52c41a',
  Fullstack: '#722ed1',
  DevOps: '#fa8c16',
  Mobile: '#eb2f96',
}

// Skill tag colors mapping
// Available categories
export const CATEGORIES = ['All', 'Frontend', 'Backend', 'Fullstack', 'DevOps', 'Mobile'] as const

export { SKILL_COLORS, getTagColor } from './tagColors'

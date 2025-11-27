export const SKILL_COLORS: Record<string, string> = {
  // Frontend
  React: '#61dafb',
  Angular: '#dd0031',
  'Vue.js': '#42b883',
  JavaScript: '#f7df1e',
  TypeScript: '#3178c6',
  'UI/UX': '#ff6b6b',
  Vuex: '#42b883',
  RxJS: '#b7178c',

  // Backend
  Python: '#3776ab',
  Django: '#092e20',
  Flask: '#000000',
  'Node.js': '#339933',
  Express: '#000000',
  Java: '#007396',
  Spring: '#6db33f',
  Maven: '#c71a36',

  // Database
  MongoDB: '#47a248',

  // DevOps
  Docker: '#2496ed',
  Kubernetes: '#326ce5',
  AWS: '#ff9900',
  EC2: '#ff9900',
  S3: '#569a31',
  Containers: '#2496ed',
  'CI/CD': '#fc6d26',
  Helm: '#0f1689',
  YAML: '#cb171e',
}

const DEFAULT_SKILL_COLOR = '#8c8c8c'

export const getTagColor = (tag: string) => SKILL_COLORS[tag] || DEFAULT_SKILL_COLOR

let skillColorStyleElement: HTMLStyleElement | null = null

const escapeAttributeValue = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')

const hexToRgb = (hex: string) => {
  const normalized = hex.replace('#', '')
  const fullHex = normalized.length === 3
    ? normalized.split('').map((char) => char + char).join('')
    : normalized

  const num = parseInt(fullHex, 16)
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  }
}

const rgbToHex = (r: number, g: number, b: number) =>
  `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`

const mixWithWhite = (hex: string, colorRatio: number) => {
  try {
    const { r, g, b } = hexToRgb(hex)
    const mixChannel = (channel: number) =>
      Math.round(channel * colorRatio + 255 * (1 - colorRatio))
    return rgbToHex(mixChannel(r), mixChannel(g), mixChannel(b))
  } catch {
    return hex
  }
}

export const ensureSkillColorStyles = () => {
  if (skillColorStyleElement || typeof document === 'undefined') {
    return
  }

  const rules = Object.entries(SKILL_COLORS)
    .map(([tag, color]) => {
      const escapedTag = escapeAttributeValue(tag)
      const backgroundColor = mixWithWhite(color, 0.1)
      const borderColor = mixWithWhite(color, 0.3)
      return `.roadmap-skill-tag[data-skill-tag="${escapedTag}"] { --skill-tag-base-color: ${color}; --skill-tag-bg-color: ${backgroundColor}; --skill-tag-border-color: ${borderColor}; }`
    })
    .join('\n')

  const style = document.createElement('style')
  style.setAttribute('data-skill-color-styles', 'true')
  style.textContent = rules
  document.head.appendChild(style)
  skillColorStyleElement = style
}


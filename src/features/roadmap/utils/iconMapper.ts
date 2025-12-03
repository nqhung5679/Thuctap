/**
 * Icon Mapper Utility
 * Maps icon names to react-icons components
 */

import { type IconType } from 'react-icons'
import {
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaVuejs,
  FaAngular,
  FaNodeJs,
  FaPython,
  FaJava,
  FaPhp,
  FaDocker,
  FaAws,
  FaGitAlt,
  FaGithub,
  FaGitlab,
  FaDatabase,
  FaCloud,
  FaMobileAlt,
  FaLock,
  FaFlask,
  FaPalette,
  FaCode,
  FaServer,
  FaRocket,
  FaTools,
  FaMicrosoft,
  FaPlug,
} from 'react-icons/fa'
import {
  SiRuby,
  SiGo,
  SiRust,
  SiSwift,
  SiKotlin,
  SiKubernetes,
  SiGooglecloud,
  SiMongodb,
  SiMysql,
  SiPostgresql,
  SiRedis,
  SiGraphql,
} from 'react-icons/si'

type IconComponent = IconType

const ICON_COMPONENT_MAP: Record<string, IconComponent> = {
  html5: FaHtml5,
  html: FaHtml5,
  css3: FaCss3Alt,
  css: FaCss3Alt,
  javascript: FaJs,
  js: FaJs,
  react: FaReact,
  vue: FaVuejs,
  vuejs: FaVuejs,
  angular: FaAngular,
  nodejs: FaNodeJs,
  node: FaNodeJs,
  python: FaPython,
  java: FaJava,
  php: FaPhp,
  ruby: SiRuby,
  go: SiGo,
  rust: SiRust,
  swift: SiSwift,
  kotlin: SiKotlin,
  docker: FaDocker,
  kubernetes: SiKubernetes,
  k8s: SiKubernetes,
  aws: FaAws,
  azure: FaMicrosoft,
  microsoft: FaMicrosoft,
  gcp: SiGooglecloud,
  googlecloud: SiGooglecloud,
  git: FaGitAlt,
  github: FaGithub,
  gitlab: FaGitlab,
  mongodb: SiMongodb,
  mongo: SiMongodb,
  mysql: SiMysql,
  postgresql: SiPostgresql,
  postgres: SiPostgresql,
  redis: SiRedis,
  graphql: SiGraphql,
  rest: FaPlug,
  api: FaPlug,
  database: FaDatabase,
  db: FaDatabase,
  frontend: FaCode,
  backend: FaServer,
  fullstack: FaRocket,
  devops: FaTools,
  mobile: FaMobileAlt,
  web: FaHtml5,
  cloud: FaCloud,
  security: FaLock,
  testing: FaFlask,
  test: FaFlask,
  design: FaPalette,
  ui: FaPalette,
  ux: FaPalette,
}

/**
 * Get icon component from icon name
 * @param iconName - Icon name from data_json.icon
 * @returns Icon component or null if not found
 */
export function getIconComponent(
  iconName: string | undefined | null
): IconComponent | null {
  if (!iconName) return null

  const normalized = iconName.toLowerCase().trim()
  return ICON_COMPONENT_MAP[normalized] || null
}


export const formatDate = (date: Date | string | number, format: 'YYYY-MM-DD' | 'YYYY-MM-DD HH:mm:ss' = 'YYYY-MM-DD'): string => {
  if (date === undefined || date === null) return ''
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  if (format === 'YYYY-MM-DD') return `${year}-${month}-${day}`
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
}

export const setStorageItem = <T = unknown>(key: string, value: T): void => {
  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value)
    localStorage.setItem(key, serialized)
  } catch (error) {
    console.error(`Error saving storage item ${key}:`, error)
  }
}

export const getStorageItem = <T = unknown>(key: string): T | null => {
  try {
    const value = localStorage.getItem(key)
    if (value == null) return null
    try {
      return JSON.parse(value) as T
    } catch {
      return value as unknown as T
    }
  } catch (error) {
    console.error(`Error reading storage item ${key}:`, error)
    return null
  }
}

export const removeStorageItem = (key: string): void => {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error removing storage item ${key}:`, error)
  }
}

/**
 * Normalize image URL from backend
 * If URL is relative (starts with /files/), prepend BASE_URL
 * If URL is already absolute, return as is
 * @param url - Image URL from backend (can be relative or absolute)
 * @returns Full URL that can be used in img src
 */
export const normalizeImageUrl = (url: string | undefined | null): string | undefined => {
  if (!url) return undefined
  
  // If already absolute URL (http:// or https://), return as is
  if (/^https?:\/\//i.test(url)) {
    return url
  }
  
  // If relative URL starting with /files/, prepend BASE_URL
  if (url.startsWith('/files/')) {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8386'
    return `${baseUrl.replace(/\/$/, '')}${url}`
  }
  
  // If relative URL not starting with /, assume it's already relative to current origin
  return url
}
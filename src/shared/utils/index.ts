/**
 * Shared utility functions (TypeScript)
 */

// -- Dates --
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

// -- Storage helpers --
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

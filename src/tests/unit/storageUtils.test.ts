import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setStorageItem, getStorageItem, removeStorageItem } from '@/shared/utils'

describe('Storage Utils - Unit Tests', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  describe('Unit: setStorageItem Function', () => {
    it('should store string value in localStorage', () => {
      setStorageItem('test-key', 'test-value')
      expect(localStorage.getItem('test-key')).toBe('test-value')
    })

    it('should store number value as JSON string in localStorage', () => {
      setStorageItem('test-key', 123)
      expect(localStorage.getItem('test-key')).toBe('123')
    })

    it('should store boolean value as JSON string in localStorage', () => {
      setStorageItem('test-key', true)
      expect(localStorage.getItem('test-key')).toBe('true')
    })

    it('should store object value as JSON string in localStorage', () => {
      const testObject = { name: 'John', age: 30 }
      setStorageItem('test-key', testObject)
      expect(localStorage.getItem('test-key')).toBe(JSON.stringify(testObject))
    })

    it('should store array value as JSON string in localStorage', () => {
      const testArray = [1, 2, 3, 'test']
      setStorageItem('test-key', testArray)
      expect(localStorage.getItem('test-key')).toBe(JSON.stringify(testArray))
    })

    it('should handle null value', () => {
      setStorageItem('test-key', null)
      expect(localStorage.getItem('test-key')).toBe('null')
    })

    it('should handle undefined value', () => {
      setStorageItem('test-key', undefined)
      expect(localStorage.getItem('test-key')).toBe('undefined')
    })

    it('should overwrite existing value with same key', () => {
      setStorageItem('test-key', 'old-value')
      setStorageItem('test-key', 'new-value')
      expect(localStorage.getItem('test-key')).toBe('new-value')
    })

    it('should handle localStorage error gracefully', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      const mockStorage = {
        getItem: vi.fn(),
        setItem: vi.fn(() => { throw new Error('Storage quota exceeded') }),
        removeItem: vi.fn(),
        clear: vi.fn(),
        length: 0,
        key: vi.fn(),
      }
      
      vi.stubGlobal('localStorage', mockStorage)

      setStorageItem('test-key', 'value')

      expect(consoleErrorSpy).toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error saving storage item test-key:',
        expect.any(Error)
      )
    })
  })

  describe('Unit: getStorageItem Function', () => {
    it('should retrieve string value from localStorage', () => {
      localStorage.setItem('test-key', 'test-value')
      const result = getStorageItem<string>('test-key')
      expect(result).toBe('test-value')
    })

    it('should retrieve and parse JSON number value from localStorage', () => {
      localStorage.setItem('test-key', '123')
      const result = getStorageItem<number>('test-key')
      expect(result).toBe(123)
    })

    it('should retrieve and parse JSON boolean value from localStorage', () => {
      localStorage.setItem('test-key', 'true')
      const result = getStorageItem<boolean>('test-key')
      expect(result).toBe(true)
    })

    it('should retrieve and parse JSON object value from localStorage', () => {
      const testObject = { name: 'John', age: 30 }
      localStorage.setItem('test-key', JSON.stringify(testObject))
      const result = getStorageItem<typeof testObject>('test-key')
      expect(result).toEqual(testObject)
    })

    it('should retrieve and parse JSON array value from localStorage', () => {
      const testArray = [1, 2, 3, 'test']
      localStorage.setItem('test-key', JSON.stringify(testArray))
      const result = getStorageItem<typeof testArray>('test-key')
      expect(result).toEqual(testArray)
    })

    it('should return null when key does not exist', () => {
      const result = getStorageItem('non-existent-key')
      expect(result).toBeNull()
    })

    it('should return string value when JSON parsing fails', () => {
      localStorage.setItem('test-key', 'invalid-json-{')
      const result = getStorageItem<string>('test-key')
      expect(result).toBe('invalid-json-{')
    })

    it('should return null when value is null string', () => {
      localStorage.setItem('test-key', 'null')
      const result = getStorageItem('test-key')
      expect(result).toBeNull()
    })

    it('should handle localStorage error gracefully', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      const mockStorage = {
        getItem: vi.fn(() => { throw new Error('Storage access denied') }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
        length: 0,
        key: vi.fn(),
      }
      
      vi.stubGlobal('localStorage', mockStorage)

      const result = getStorageItem('test-key')

      expect(result).toBeNull()
      expect(consoleErrorSpy).toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error reading storage item test-key:',
        expect.any(Error)
      )
    })

    it('should handle empty string value', () => {
      localStorage.setItem('test-key', '')
      const result = getStorageItem<string>('test-key')
      expect(result).toBe('')
    })
  })

  describe('Unit: removeStorageItem Function', () => {
    it('should remove item from localStorage', () => {
      localStorage.setItem('test-key', 'test-value')
      expect(localStorage.getItem('test-key')).toBe('test-value')

      removeStorageItem('test-key')

      expect(localStorage.getItem('test-key')).toBeNull()
    })

    it('should handle removing non-existent key gracefully', () => {
      expect(() => {
        removeStorageItem('non-existent-key')
      }).not.toThrow()
      expect(localStorage.getItem('non-existent-key')).toBeNull()
    })

    it('should handle localStorage error gracefully', () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      const mockStorage = {
        getItem: vi.fn(),
        setItem: vi.fn(),
        removeItem: vi.fn(() => { throw new Error('Storage access denied') }),
        clear: vi.fn(),
        length: 0,
        key: vi.fn(),
      }
      
      vi.stubGlobal('localStorage', mockStorage)

      removeStorageItem('test-key')

      expect(consoleErrorSpy).toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error removing storage item test-key:',
        expect.any(Error)
      )
    })

    it('should remove multiple items independently', () => {
      localStorage.setItem('key1', 'value1')
      localStorage.setItem('key2', 'value2')
      localStorage.setItem('key3', 'value3')

      removeStorageItem('key2')

      expect(localStorage.getItem('key1')).toBe('value1')
      expect(localStorage.getItem('key2')).toBeNull()
      expect(localStorage.getItem('key3')).toBe('value3')
    })
  })

  describe('Unit: Storage Utils Integration', () => {
    it('should set and get value correctly', () => {
      const testValue = { id: 1, name: 'Test' }
      setStorageItem('test-key', testValue)
      const retrieved = getStorageItem<typeof testValue>('test-key')
      expect(retrieved).toEqual(testValue)
    })

    it('should set, get, and remove value correctly', () => {
      setStorageItem('test-key', 'value')
      expect(getStorageItem('test-key')).toBe('value')

      removeStorageItem('test-key')
      expect(getStorageItem('test-key')).toBeNull()
    })

    it('should handle complex nested objects', () => {
      const complexObject = {
        user: {
          id: 1,
          profile: {
            name: 'John',
            settings: { theme: 'dark', notifications: true },
          },
        },
        metadata: { createdAt: '2024-01-01', tags: ['tag1', 'tag2'] },
      }

      setStorageItem('complex-key', complexObject)
      const retrieved = getStorageItem<typeof complexObject>('complex-key')
      expect(retrieved).toEqual(complexObject)
    })
  })
})
import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  parseJSON,
  isSuccessResponse,
  handleApiError,
  joinURL,
  unwrapApiResponse,
  type ApiResponse,
} from '@/shared/utils/http'

describe('HTTP Utils - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Unit: parseJSON Function', () => {
    it('should parse valid JSON response', async () => {
      const jsonData = { id: 1, name: 'Test' }
      const response = new Response(JSON.stringify(jsonData))

      const result = await parseJSON<typeof jsonData>(response)

      expect(result).toEqual(jsonData)
    })

    it('should return null for empty response', async () => {
      const response = new Response('')

      const result = await parseJSON(response)

      expect(result).toBeNull()
    })

    it('should return null for whitespace-only response', async () => {
      const response = new Response('   ')

      const result = await parseJSON(response)

      expect(result).toBeNull()
    })

    it('should handle invalid JSON gracefully', async () => {
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const response = new Response('invalid json {')

      const result = await parseJSON(response)

      expect(result).toBeNull()
      expect(consoleErrorSpy).toHaveBeenCalled()
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error parsing JSON:', expect.any(Error))

      consoleErrorSpy.mockRestore()
    })

    it('should parse array JSON', async () => {
      const jsonArray = [1, 2, 3, { id: 4 }]
      const response = new Response(JSON.stringify(jsonArray))

      const result = await parseJSON<typeof jsonArray>(response)

      expect(result).toEqual(jsonArray)
    })

    it('should parse null JSON value', async () => {
      const response = new Response('null')

      const result = await parseJSON(response)

      expect(result).toBeNull()
    })

    it('should parse number JSON value', async () => {
      const response = new Response('123')

      const result = await parseJSON<number>(response)

      expect(result).toBe(123)
    })

    it('should parse string JSON value', async () => {
      const response = new Response('"test-string"')

      const result = await parseJSON<string>(response)

      expect(result).toBe('test-string')
    })
  })

  describe('Unit: isSuccessResponse Function', () => {
    it('should return true for 200 status', () => {
      const response = new Response('', { status: 200 })

      const result = isSuccessResponse(response)

      expect(result).toBe(true)
    })

    it('should return true for 201 status', () => {
      const response = new Response('', { status: 201 })

      const result = isSuccessResponse(response)

      expect(result).toBe(true)
    })

    it('should return true for 204 status', () => {
      const response = new Response('', { status: 204 })

      const result = isSuccessResponse(response)

      expect(result).toBe(true)
    })

    it('should return false for 400 status', () => {
      const response = new Response('', { status: 400 })

      const result = isSuccessResponse(response)

      expect(result).toBe(false)
    })

    it('should return false for 401 status', () => {
      const response = new Response('', { status: 401 })

      const result = isSuccessResponse(response)

      expect(result).toBe(false)
    })

    it('should return false for 500 status', () => {
      const response = new Response('', { status: 500 })

      const result = isSuccessResponse(response)

      expect(result).toBe(false)
    })

    it('should return false for null response', () => {
      const result = isSuccessResponse(null as unknown as Response)

      expect(result).toBe(false)
    })

    it('should return false for undefined response', () => {
      const result = isSuccessResponse(undefined as unknown as Response)

      expect(result).toBe(false)
    })
  })

  describe('Unit: handleApiError Function', () => {
    it('should create error with message from response data', async () => {
      const errorData = { message: 'Custom error message' }
      const response = new Response(JSON.stringify(errorData), { status: 400 })

      const error = await handleApiError(response)

      expect(error).toBeInstanceOf(Error)
      expect(error.message).toBe('Custom error message')
      expect(error.status).toBe(400)
      expect(error.data).toEqual(errorData)
    })

    it('should create error with default message when data.message is missing', async () => {
      const response = new Response('', { status: 500, statusText: 'Internal Server Error' })

      const error = await handleApiError(response)

      expect(error).toBeInstanceOf(Error)
      expect(error.message).toBe('HTTP 500: Internal Server Error')
      expect(error.status).toBe(500)
    })

    it('should include status code in error', async () => {
      const response = new Response('', { status: 404 })

      const error = await handleApiError(response)

      expect(error.status).toBe(404)
    })

    it('should include error data in error object', async () => {
      const errorData = { code: 'ERR_001', message: 'Not found', details: {} }
      const response = new Response(JSON.stringify(errorData), { status: 404 })

      const error = await handleApiError(response)

      expect(error.data).toEqual(errorData)
    })

    it('should handle response with null JSON data', async () => {
      const response = new Response('null', { status: 400 })

      const error = await handleApiError(response)

      expect(error).toBeInstanceOf(Error)
      expect(error.status).toBe(400)
    })

    it('should handle response with empty JSON object', async () => {
      const response = new Response('{}', { status: 400, statusText: 'Bad Request' })

      const error = await handleApiError(response)

      expect(error).toBeInstanceOf(Error)
      expect(error.message).toBe('HTTP 400: Bad Request')
      expect(error.status).toBe(400)
    })
  })

  describe('Unit: joinURL Function', () => {
    it('should return base URL when path is not provided', () => {
      const base = 'https://api.example.com'
      const result = joinURL(base)

      expect(result).toBe(base)
    })

    it('should return base URL when path is empty string', () => {
      const base = 'https://api.example.com'
      const result = joinURL(base, '')

      expect(result).toBe(base)
    })

    it('should join base URL with path', () => {
      const base = 'https://api.example.com'
      const path = '/users'
      const result = joinURL(base, path)

      expect(result).toBe('https://api.example.com/users')
    })

    it('should handle base URL with trailing slash', () => {
      const base = 'https://api.example.com/'
      const path = '/users'
      const result = joinURL(base, path)

      expect(result).toBe('https://api.example.com/users')
    })

    it('should handle path without leading slash', () => {
      const base = 'https://api.example.com'
      const path = 'users'
      const result = joinURL(base, path)

      expect(result).toBe('https://api.example.com/users')
    })

    it('should handle both base with trailing slash and path with leading slash', () => {
      const base = 'https://api.example.com/'
      const path = '/users'
      const result = joinURL(base, path)

      expect(result).toBe('https://api.example.com/users')
    })

    it('should return absolute URL when path is absolute URL', () => {
      const base = 'https://api.example.com'
      const path = 'https://other-api.com/endpoint'
      const result = joinURL(base, path)

      expect(result).toBe('https://other-api.com/endpoint')
    })

    it('should handle HTTP absolute URL', () => {
      const base = 'https://api.example.com'
      const path = 'http://other-api.com/endpoint'
      const result = joinURL(base, path)

      expect(result).toBe('http://other-api.com/endpoint')
    })

    it('should handle nested paths', () => {
      const base = 'https://api.example.com'
      const path = '/api/v1/users'
      const result = joinURL(base, path)

      expect(result).toBe('https://api.example.com/api/v1/users')
    })

    it('should handle base URL without protocol (edge case)', () => {
      const base = 'api.example.com'
      const path = '/users'
      const result = joinURL(base, path)

      expect(result).toBe('api.example.com/users')
    })
  })

  describe('Unit: unwrapApiResponse Function', () => {
    it('should return data when response is successful', () => {
      const response: ApiResponse<{ id: number }> = {
        success: true,
        data: { id: 1 },
      }

      const result = unwrapApiResponse(response)

      expect(result).toEqual({ id: 1 })
    })

    it('should return null data when response is successful with null data', () => {
      const response: ApiResponse<null> = {
        success: true,
        data: null,
      }

      const result = unwrapApiResponse(response)

      expect(result).toBeNull()
    })

    it('should throw error when response is not successful', () => {
      const response: ApiResponse<unknown> = {
        success: false,
        error: {
          code: 400,
          message: 'Bad request',
        },
      }

      expect(() => unwrapApiResponse(response)).toThrow('Bad request')
    })

    it('should throw default error message when error.message is missing', () => {
      const response: ApiResponse<unknown> = {
        success: false,
        error: {
          code: 500,
        },
      }

      expect(() => unwrapApiResponse(response)).toThrow('API request failed')
    })

    it('should throw default error message when error is missing', () => {
      const response: ApiResponse<unknown> = {
        success: false,
      }

      expect(() => unwrapApiResponse(response)).toThrow('API request failed')
    })

    it('should handle response with string data', () => {
      const response: ApiResponse<string> = {
        success: true,
        data: 'test-string',
      }

      const result = unwrapApiResponse(response)

      expect(result).toBe('test-string')
    })

    it('should handle response with array data', () => {
      const response: ApiResponse<number[]> = {
        success: true,
        data: [1, 2, 3],
      }

      const result = unwrapApiResponse(response)

      expect(result).toEqual([1, 2, 3])
    })

    it('should handle response with complex nested data', () => {
      const complexData = {
        user: {
          id: 1,
          profile: {
            name: 'John',
            settings: { theme: 'dark' },
          },
        },
        metadata: ['tag1', 'tag2'],
      }

      const response: ApiResponse<typeof complexData> = {
        success: true,
        data: complexData,
      }

      const result = unwrapApiResponse(response)

      expect(result).toEqual(complexData)
    })
  })
})
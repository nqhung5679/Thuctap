import { describe, it, expect } from 'vitest'
import { getErrorMessage } from '@/shared/utils/api-error'

describe('getErrorMessage', () => {
  it('should return default message when error is null or undefined', () => {
    expect(getErrorMessage(null)).toBe('An unknown error occurred.')
    expect(getErrorMessage(undefined)).toBe('An unknown error occurred.')
  })

  it('should extract message from nested API error structure', () => {
    const mockError = {
      data: {
        error: {
          message: 'Invalid credentials',
        },
      },
    }
    expect(getErrorMessage(mockError)).toBe('Invalid credentials')
  })

  it('should extract message from flat API error structure', () => {
    const mockError = {
      data: {
        message: 'User already exists',
      },
    }
    expect(getErrorMessage(mockError)).toBe('User already exists')
  })

  it('should return message from standard Error instance', () => {
    const error = new Error('Network Error')
    expect(getErrorMessage(error)).toBe('Network Error')
  })

  it('should return message from generic object with message property', () => {
    const customError = { message: 'Custom validation error' }
    expect(getErrorMessage(customError)).toBe('Custom validation error')
  })

  it('should return fallback message for unknown error structure', () => {
    const weirdError = { status: 500, statusText: 'Internal Server Error' }
    expect(getErrorMessage(weirdError)).toBe('Failed to process request. Please try again.')
  })
  
  it('should prioritize nested error message over flat message', () => {
    const complexError = {
      data: {
        message: 'Flat message',
        error: {
          message: 'Nested message',
        },
      },
    }
    expect(getErrorMessage(complexError)).toBe('Nested message')
  })
})
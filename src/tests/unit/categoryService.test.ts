import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as categoryService from '@/features/roadmap/services/categoryService';
import * as apiService from '@/services/api';
import { API_ENDPOINTS } from '@/shared/constants';
import type { Category } from '@/features/roadmap/types';

vi.mock('@/services/api', () => ({
  get: vi.fn(),
}));

describe('categoryService - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const createMockCategory = (overrides?: Partial<Category>): Category => ({
    id: 1,
    name: 'Frontend',
    description: 'Frontend development',
    ...overrides,
  });

  describe('getCategories', () => {
    it('should fetch categories successfully', async () => {
      const mockCategories: Category[] = [
        createMockCategory({ id: 1, name: 'Frontend' }),
        createMockCategory({ id: 2, name: 'Backend' }),
        createMockCategory({ id: 3, name: 'Fullstack' }),
      ];

      const mockResponse = {
        success: true,
        data: mockCategories,
        error: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await categoryService.getCategories();

      expect(apiService.get).toHaveBeenCalledWith(API_ENDPOINTS.CATEGORY.LIST);
      expect(result).toEqual(mockCategories);
      expect(result.length).toBe(3);
    });

    it('should return empty array when API call fails', async () => {
      const mockErrorResponse = {
        success: false,
        data: null,
        error: {
          code: 500,
          message: 'Internal Server Error',
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockErrorResponse);

      const result = await categoryService.getCategories();

      expect(result).toEqual([]);
      expect(console.error).toHaveBeenCalledWith(
        'Failed to fetch categories:',
        mockErrorResponse.error
      );
    });

    it('should return empty array when API returns no data', async () => {
      const mockResponse = {
        success: true,
        data: null,
        error: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await categoryService.getCategories();

      expect(result).toEqual([]);
      expect(console.error).toHaveBeenCalled();
    });

    it('should return empty array when response.data is undefined', async () => {
      const mockResponse = {
        success: true,
        data: undefined,
        error: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await categoryService.getCategories();

      expect(result).toEqual([]);
      expect(console.error).toHaveBeenCalled();
    });

    it('should handle network error and return empty array', async () => {
      const networkError = new Error('Network error');
      vi.mocked(apiService.get).mockRejectedValue(networkError);

      const result = await categoryService.getCategories();

      expect(result).toEqual([]);
      expect(console.error).toHaveBeenCalledWith(
        'Error fetching categories:',
        networkError
      );
    });

    it('should handle empty categories array', async () => {
      const mockResponse = {
        success: true,
        data: [],
        error: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await categoryService.getCategories();

      expect(result).toEqual([]);
    });

    it('should handle categories with optional fields', async () => {
      const mockCategories: Category[] = [
        createMockCategory({
          id: 1,
          name: 'Frontend',
          description: 'Frontend development category',
        }),
        createMockCategory({
          id: 2,
          name: 'Backend',
          description: undefined,
        }),
      ];

      const mockResponse = {
        success: true,
        data: mockCategories,
        error: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await categoryService.getCategories();

      expect(result).toEqual(mockCategories);
      expect(result[0]?.description).toBe('Frontend development category');
      expect(result[1]?.description).toBeUndefined();
    });

    it('should handle API error with missing error message', async () => {
      const mockErrorResponse = {
        success: false,
        data: null,
        error: {
          code: 500,
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockErrorResponse);

      const result = await categoryService.getCategories();

      expect(result).toEqual([]);
      expect(console.error).toHaveBeenCalled();
    });

    it('should handle exception with non-standard error structure', async () => {
      const customError = { status: 500, statusText: 'Server Error' };
      vi.mocked(apiService.get).mockRejectedValue(customError);

      const result = await categoryService.getCategories();

      expect(result).toEqual([]);
      expect(console.error).toHaveBeenCalledWith(
        'Error fetching categories:',
        customError
      );
    });
  });
});


import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as tagService from '@/features/tag/services/tagService';
import * as apiService from '@/services/api';
import { API_ENDPOINTS } from '@/shared/constants';
import type { TagListResponse, TagFilters, Tag } from '@/features/tag/types';

vi.mock('@/services/api', () => ({
  get: vi.fn(),
}));

interface MockTag {
  id: number;
  name: string;
  description?: string;
}

describe('tagService - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const createMockTag = (overrides?: Partial<MockTag>): MockTag => ({
    id: 1,
    name: 'React',
    description: 'A JavaScript library for building user interfaces',
    ...overrides,
  });

  describe('getTags', () => {
    it('should fetch tags successfully without filters', async () => {
      const mockTags: MockTag[] = [
        createMockTag({ id: 1, name: 'React' }),
        createMockTag({ id: 2, name: 'TypeScript' }),
        createMockTag({ id: 3, name: 'Node.js' }),
      ];

      const mockResponse: TagListResponse = {
        success: true,
        data: mockTags as Tag[],
        error: null,
        meta: {
          pagination: {
            total_records: 3,
            items_count: 3,
            per_page: 10,
            current_page: 1,
            total_pages: 1,
          },
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await tagService.getTags();

      expect(apiService.get).toHaveBeenCalledWith(API_ENDPOINTS.TAG.LIST, {});
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTags);
      expect(result.error).toBeNull();
    });

    it('should fetch tags with keyword filter', async () => {
      const mockTags: MockTag[] = [
        createMockTag({ id: 1, name: 'React' }),
      ];

      const mockResponse: TagListResponse = {
        success: true,
        data: mockTags as Tag[],
        error: null,
        meta: {
          pagination: {
            total_records: 1,
            items_count: 1,
            per_page: 10,
            current_page: 1,
            total_pages: 1,
          },
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const filters: TagFilters = { keyword: 'React' };
      const result = await tagService.getTags(filters);

      expect(apiService.get).toHaveBeenCalledWith(API_ENDPOINTS.TAG.LIST, {
        keyword: 'React',
      });
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTags);
    });

    it('should fetch tags with pagination filters', async () => {
      const mockTags: MockTag[] = [
        createMockTag({ id: 1, name: 'React' }),
        createMockTag({ id: 2, name: 'TypeScript' }),
      ];

      const mockResponse: TagListResponse = {
        success: true,
        data: mockTags as Tag[],
        error: null,
        meta: {
          pagination: {
            total_records: 20,
            items_count: 2,
            per_page: 2,
            current_page: 1,
            total_pages: 10,
          },
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const filters: TagFilters = { page: 1, per_page: 2 };
      const result = await tagService.getTags(filters);

      expect(apiService.get).toHaveBeenCalledWith(API_ENDPOINTS.TAG.LIST, {
        page: 1,
        per_page: 2,
      });
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTags);
      expect(result.meta?.pagination?.total_records).toBe(20);
    });

    it('should fetch tags with all filters combined', async () => {
      const mockTags: MockTag[] = [
        createMockTag({ id: 1, name: 'React' }),
      ];

      const mockResponse: TagListResponse = {
        success: true,
        data: mockTags as Tag[],
        error: null,
        meta: {
          pagination: {
            total_records: 1,
            items_count: 1,
            per_page: 10,
            current_page: 1,
            total_pages: 1,
          },
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const filters: TagFilters = {
        keyword: 'React',
        page: 1,
        per_page: 10,
      };
      const result = await tagService.getTags(filters);

      expect(apiService.get).toHaveBeenCalledWith(API_ENDPOINTS.TAG.LIST, {
        keyword: 'React',
        page: 1,
        per_page: 10,
      });
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockTags);
    });

    it('should handle API error response', async () => {
      const mockErrorResponse: TagListResponse = {
        success: false,
        data: null,
        error: {
          status: 500,
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch tags',
        },
        meta: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockErrorResponse);

      const result = await tagService.getTags();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.error).toEqual({
        status: 500,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch tags',
      });
    });

    it('should handle empty tags response', async () => {
      const mockResponse: TagListResponse = {
        success: true,
        data: [],
        error: null,
        meta: {
          pagination: {
            total_records: 0,
            items_count: 0,
            per_page: 10,
            current_page: 1,
            total_pages: 0,
          },
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await tagService.getTags();

      expect(result.success).toBe(true);
      expect(result.data).toEqual([]);
      expect(result.meta?.pagination?.total_records).toBe(0);
    });

    it('should handle network error', async () => {
      const networkError = new Error('Network error');
      vi.mocked(apiService.get).mockRejectedValue(networkError);

      await expect(tagService.getTags()).rejects.toThrow('Network error');
    });
  });

  describe('getTagById', () => {
    it('should fetch tag by ID successfully', async () => {
      const mockTag = createMockTag({ id: 1, name: 'React' });

      const mockResponse = {
        success: true,
        data: mockTag as Tag,
        error: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await tagService.getTagById(1);

      expect(apiService.get).toHaveBeenCalledWith(
        API_ENDPOINTS.TAG.GET_BY_ID.replace(':id', '1')
      );
      expect(result).toEqual(mockTag);
    });

    it('should throw error when tag not found', async () => {
      const mockErrorResponse = {
        success: false,
        data: null,
        error: {
          status: 404,
          code: 'NOT_FOUND',
          message: 'Tag not found',
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockErrorResponse);

      await expect(tagService.getTagById(999)).rejects.toThrow('Tag not found');
    });

    it('should throw error when API returns error without message', async () => {
      const mockErrorResponse = {
        success: false,
        data: null,
        error: {
          status: 500,
          code: 'INTERNAL_SERVER_ERROR',
          message: null as any,
        },
      };

      vi.mocked(apiService.get).mockResolvedValue(mockErrorResponse);

      await expect(tagService.getTagById(1)).rejects.toThrow('Tag not found');
    });

    it('should handle network error', async () => {
      const networkError = new Error('Network error');
      vi.mocked(apiService.get).mockRejectedValue(networkError);

      await expect(tagService.getTagById(1)).rejects.toThrow('Network error');
    });

    it('should fetch tag with description', async () => {
      const mockTag = createMockTag({
        id: 1,
        name: 'React',
        description: 'A JavaScript library for building user interfaces',
      });

      const mockResponse = {
        success: true,
        data: mockTag as Tag,
        error: null,
      };

      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await tagService.getTagById(1);

      expect(result).toEqual(mockTag);
      expect(result.description).toBe('A JavaScript library for building user interfaces');
    });
  });
});


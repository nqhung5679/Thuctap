import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as roadmapService from '@/features/roadmap/services/roadmapService';
import * as apiService from '@/services/api';
import { API_ENDPOINTS } from '@/shared/constants';
import type { RoadmapListResponse, RoadmapFilters, Roadmap, RoadmapViewApiResponse } from '@/features/roadmap/types';

vi.mock('@/services/api', () => ({
  get: vi.fn(),
}));

interface MockRoadmap {
  id: number;
  name: string;
  avatarUrl: string;
  createdAt: string;
  updatedAt: string;
  authorName: string;
  category?: {
    id: number;
    name: string;
  };
  tags?: Array<{ id: number; name: string }>;
  icon?: string;
  description?: string;
}

describe('roadmapService - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const createMockRoadmap = (overrides?: Partial<MockRoadmap>): MockRoadmap => ({
    id: 1,
    name: 'Test Roadmap',
    avatarUrl: 'https://example.com/avatar.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
    authorName: 'John Doe',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'React' },
      { id: 2, name: 'TypeScript' },
    ],
    icon: 'icon-url',
    description: 'Test description',
    ...overrides,
  });

  const createMockRoadmapList = (count: number = 3): MockRoadmap[] => {
    return Array.from({ length: count }, (_, i) =>
      createMockRoadmap({
        id: i + 1,
        name: `Roadmap ${i + 1}`,
        category: {
          id: i + 1,
          name: i % 2 === 0 ? 'Frontend' : 'Backend',
        },
        tags: [
          { id: i + 1, name: `Tag${i + 1}` },
          { id: i + 2, name: `Tag${i + 2}` },
        ],
      })
    );
  };

  const createMockApiResponse = <T>(data: T | null, success: boolean = true) => ({
    success,
    data: success ? data : null,
    error: success ? null : { code: 500, message: 'Error' },
  });

  describe('Unit: getRoadmaps Function', () => {
    it('should call get API with correct endpoint', async () => {
      const mockRoadmaps = createMockRoadmapList(2);
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      await roadmapService.getRoadmaps();

      expect(apiService.get).toHaveBeenCalledWith(API_ENDPOINTS.ROADMAP.LIST);
    });

    it('should return mapped roadmaps on successful API call', async () => {
      const mockRoadmaps = createMockRoadmapList(2);
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data?.length).toBe(2);
      expect(result.error).toBeNull();
    });

    it('should map backend roadmap response to frontend format correctly', async () => {
      const mockBackendRoadmap = createMockRoadmap();
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse([mockBackendRoadmap]));

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(true);
      expect(result.data?.[0]).toMatchObject({
        id: mockBackendRoadmap.id,
        name: mockBackendRoadmap.name,
        avatarUrl: mockBackendRoadmap.avatarUrl,
        createdAt: mockBackendRoadmap.createdAt,
        updatedAt: mockBackendRoadmap.updatedAt,
        authorName: mockBackendRoadmap.authorName,
        category: mockBackendRoadmap.category,
        tags: mockBackendRoadmap.tags,
        avatar_url: mockBackendRoadmap.avatarUrl,
        created_at: mockBackendRoadmap.createdAt,
        updated_at: mockBackendRoadmap.updatedAt,
        author: mockBackendRoadmap.authorName,
        icon: mockBackendRoadmap.icon,
        description: mockBackendRoadmap.description,
      });
    });

    it('should handle roadmaps with empty tags array', async () => {
      const mockRoadmap = createMockRoadmap({ tags: [] });
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse([mockRoadmap]));

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(true);
      expect(result.data?.[0]?.tags).toEqual([]);
    });

    it('should handle roadmaps with undefined tags', async () => {
      const mockRoadmap = createMockRoadmap();
      delete mockRoadmap.tags;
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse([mockRoadmap]));

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(true);
      expect(result.data?.[0]?.tags).toEqual([]);
    });

    it('should filter roadmaps by keyword (case insensitive)', async () => {
      const mockRoadmaps = [
        createMockRoadmap({ id: 1, name: 'React Roadmap', tags: [{ id: 1, name: 'Vue' }] }),
        createMockRoadmap({ id: 2, name: 'Vue Roadmap', tags: [{ id: 2, name: 'Vue' }] }),
        createMockRoadmap({ id: 3, name: 'Angular Roadmap', tags: [{ id: 3, name: 'Angular' }] }),
      ];

      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = { keyword: 'react' };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
      expect(result.data?.[0]?.name).toBe('React Roadmap');
    });

    it('should filter roadmaps by keyword in category name', async () => {
      const mockRoadmaps = [
        createMockRoadmap({ id: 1, name: 'Roadmap 1', category: { id: 1, name: 'Frontend' } }),
        createMockRoadmap({ id: 2, name: 'Roadmap 2', category: { id: 2, name: 'Backend' } }),
      ];

      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = { keyword: 'frontend' };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
      expect(result.data?.[0]?.category?.name).toBe('Frontend');
    });

    it('should filter roadmaps by keyword in tag name', async () => {
      const mockRoadmaps = [
        createMockRoadmap({
          id: 1,
          name: 'Roadmap 1',
          tags: [{ id: 1, name: 'React' }],
        }),
        createMockRoadmap({
          id: 2,
          name: 'Roadmap 2',
          tags: [{ id: 2, name: 'Vue' }],
        }),
      ];

      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = { keyword: 'react' };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
      expect(result.data?.[0]?.tags?.[0]?.name).toBe('React');
    });

    it('should filter roadmaps by category (case insensitive)', async () => {
      const mockRoadmaps = [
        createMockRoadmap({ id: 1, category: { id: 1, name: 'Frontend' } }),
        createMockRoadmap({ id: 2, category: { id: 2, name: 'Backend' } }),
        createMockRoadmap({ id: 3, category: { id: 3, name: 'Frontend' } }),
      ];

      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = { category: 'frontend' };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(2);
      expect(result.data?.every((r) => r.category?.name === 'Frontend')).toBe(true);
    });

    it('should filter roadmaps by tag (case insensitive)', async () => {
      const mockRoadmaps = [
        createMockRoadmap({
          id: 1,
          tags: [
            { id: 1, name: 'React' },
            { id: 2, name: 'TypeScript' },
          ],
        }),
        createMockRoadmap({
          id: 2,
          tags: [{ id: 3, name: 'Vue' }],
        }),
        createMockRoadmap({
          id: 3,
          tags: [{ id: 4, name: 'React' }],
        }),
      ];

      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = { tag: 'react' };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(2);
      expect(
        result.data?.every((r) => r.tags?.some((t) => t.name.toLowerCase() === 'react'))
      ).toBe(true);
    });

    it('should paginate roadmaps correctly', async () => {
      const mockRoadmaps = createMockRoadmapList(15);
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = { page: 2, per_page: 5 };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(5);
      expect(result.meta?.pagination).toMatchObject({
        total_records: 15,
        items_count: 5,
        per_page: 5,
        current_page: 2,
        total_pages: 3,
      });
    });

    it('should use default pagination values when not provided', async () => {
      const mockRoadmaps = createMockRoadmapList(15);
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(10);
      expect(result.meta?.pagination).toMatchObject({
        total_records: 15,
        items_count: 10,
        per_page: 10,
        current_page: 1,
        total_pages: 2,
      });
    });

    it('should handle pagination on last page correctly', async () => {
      const mockRoadmaps = createMockRoadmapList(15);
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = { page: 2, per_page: 10 };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(5);
      expect(result.meta?.pagination).toMatchObject({
        total_records: 15,
        items_count: 5,
        per_page: 10,
        current_page: 2,
        total_pages: 2,
      });
    });

    it('should combine multiple filters correctly', async () => {
      const mockRoadmaps = [
        createMockRoadmap({
          id: 1,
          name: 'React Frontend Roadmap',
          category: { id: 1, name: 'Frontend' },
          tags: [{ id: 1, name: 'React' }],
        }),
        createMockRoadmap({
          id: 2,
          name: 'Vue Frontend Roadmap',
          category: { id: 1, name: 'Frontend' },
          tags: [{ id: 2, name: 'Vue' }],
        }),
        createMockRoadmap({
          id: 3,
          name: 'React Backend Roadmap',
          category: { id: 2, name: 'Backend' },
          tags: [{ id: 1, name: 'React' }],
        }),
      ];

      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmaps));

      const filters: RoadmapFilters = {
        keyword: 'react',
        category: 'frontend',
        tag: 'react',
      };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
      expect(result.data?.[0]?.id).toBe(1);
    });

    it('should return error response when API call fails', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: false,
        error: {
          code: 500,
          message: 'Internal Server Error',
        },
      });

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.error).toMatchObject({
        status: 500,
        code: 'UNKNOWN_ERROR',
        message: 'Internal Server Error',
      });
      expect(result.meta).toBeNull();
    });

    it('should return error response when API returns no data', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(null));

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.error).toMatchObject({
        status: 500,
        code: 'UNKNOWN_ERROR',
        message: 'Failed to fetch roadmaps',
      });
    });

    it('should handle API error with default message when error message is missing', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: false,
        error: {
          code: 500,
        },
      });

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('Failed to fetch roadmaps');
    });

    it('should handle exception during API call', async () => {
      const error = new Error('Network error');
      vi.mocked(apiService.get).mockRejectedValue(error);

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(false);
      expect(result.data).toBeNull();
      expect(result.error).toMatchObject({
        status: 500,
        code: 'UNKNOWN_ERROR',
        message: 'Network error',
      });
    });

    it('should handle exception with status property', async () => {
      const error = new Error('API error') as Error & { status?: number };
      error.status = 404;
      vi.mocked(apiService.get).mockRejectedValue(error);

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(false);
      expect(result.error?.status).toBe(404);
    });

    it('should handle empty roadmap list', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse([]));

      const result = await roadmapService.getRoadmaps();

      expect(result.success).toBe(true);
      expect(result.data).toEqual([]);
      expect(result.meta?.pagination).toMatchObject({
        total_records: 0,
        items_count: 0,
        per_page: 10,
        current_page: 1,
        total_pages: 0,
      });
    });

    it('should handle roadmaps with missing category', async () => {
      const mockRoadmap = createMockRoadmap();
      delete mockRoadmap.category;
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse([mockRoadmap]));

      const filters: RoadmapFilters = { keyword: 'test' };
      const result = await roadmapService.getRoadmaps(filters);

      expect(result.success).toBe(true);
      expect(result.data?.length).toBe(1);
    });
  });

  describe('Unit: searchRoadmaps Function', () => {
    const createMockSearchResponse = (): RoadmapListResponse => ({
      success: true,
      data: [],
      error: null,
      meta: null,
    });

    it('should call get API with correct search endpoint and keyword', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockSearchResponse());

      await roadmapService.searchRoadmaps('react');

      expect(apiService.get).toHaveBeenCalledWith(
        expect.stringContaining(API_ENDPOINTS.ROADMAP.SEARCH)
      );
      expect(apiService.get).toHaveBeenCalledWith(expect.stringContaining('keyword=react'));
    });

    it('should include page parameter when provided', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockSearchResponse());

      await roadmapService.searchRoadmaps('react', 2);

      expect(apiService.get).toHaveBeenCalledWith(expect.stringContaining('page=2'));
    });

    it('should include per_page parameter when provided', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockSearchResponse());

      await roadmapService.searchRoadmaps('react', 1, 20);

      expect(apiService.get).toHaveBeenCalledWith(expect.stringContaining('per_page=20'));
    });

    it('should include all parameters in URL', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockSearchResponse());

      await roadmapService.searchRoadmaps('react', 2, 15);

      expect(apiService.get).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.get).mock.calls[0]?.[0] as string;
      expect(callArgs).toBeDefined();
      expect(callArgs).toContain('keyword=react');
      expect(callArgs).toContain('page=2');
      expect(callArgs).toContain('per_page=15');
    });

    it('should return API response directly', async () => {
      const mockResponse: RoadmapListResponse = {
        success: true,
        data: [createMockRoadmap() as Roadmap],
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

      const result = await roadmapService.searchRoadmaps('react');

      expect(result).toEqual(mockResponse);
    });

    it('should handle search without pagination parameters', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockSearchResponse());

      await roadmapService.searchRoadmaps('react');

      expect(apiService.get).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.get).mock.calls[0]?.[0] as string;
      expect(callArgs).toBeDefined();
      expect(callArgs).toContain('keyword=react');
      expect(callArgs).not.toContain('page=');
      expect(callArgs).not.toContain('per_page=');
    });
  });

  describe('Unit: getRoadmapById Function', () => {
    it('should call get API with correct endpoint and ID', async () => {
      const mockRoadmap = createMockRoadmap();
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmap));

      await roadmapService.getRoadmapById(1);

      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/1');
    });

    it('should return roadmap data on successful API call', async () => {
      const mockRoadmap = createMockRoadmap();
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockRoadmap));

      const result = await roadmapService.getRoadmapById(1);

      expect(result).toEqual(mockRoadmap);
    });

    it('should throw error when API call fails', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: false,
        error: {
          code: 404,
          message: 'Roadmap not found',
        },
      });

      await expect(roadmapService.getRoadmapById(999)).rejects.toThrow('Roadmap not found');
    });

    it('should throw error when API returns no data', async () => {
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(null));

      await expect(roadmapService.getRoadmapById(1)).rejects.toThrow('Roadmap not found');
    });

    it('should throw error with default message when error message is missing', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: false,
        error: {},
      });

      await expect(roadmapService.getRoadmapById(1)).rejects.toThrow('Roadmap not found');
    });

    it('should handle different roadmap IDs', async () => {
      const mockRoadmap1 = createMockRoadmap({ id: 1 });
      const mockRoadmap2 = createMockRoadmap({ id: 2 });

      vi.mocked(apiService.get)
        .mockResolvedValueOnce(createMockApiResponse(mockRoadmap1))
        .mockResolvedValueOnce(createMockApiResponse(mockRoadmap2));

      const result1 = await roadmapService.getRoadmapById(1);
      const result2 = await roadmapService.getRoadmapById(2);

      expect(result1.id).toBe(1);
      expect(result2.id).toBe(2);
      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/1');
      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/2');
    });
  });

  describe('Unit: getRoadmapJson Function', () => {
    interface MockRoadmapJson {
      id: number;
      name: string;
      nodes: Array<{ id: string; x: number; y: number; title: string; level: number }>;
      edges: unknown[];
    }

    it('should call get API with correct JSON endpoint and ID', async () => {
      const mockJson: MockRoadmapJson = { id: 1, name: 'Test', nodes: [], edges: [] };
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockJson));

      await roadmapService.getRoadmapJson(1);

      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/1/json');
    });

    it('should return unwrapped JSON data on successful API call', async () => {
      const mockJson: MockRoadmapJson = {
        id: 1,
        name: 'Test Roadmap',
        nodes: [{ id: '1', x: 0, y: 0, title: 'Node 1', level: 1 }],
        edges: [],
      };
      vi.mocked(apiService.get).mockResolvedValue(createMockApiResponse(mockJson));

      const result = await roadmapService.getRoadmapJson(1);

      expect(result).toEqual(mockJson);
    });

    it('should throw error when API call fails', async () => {
      vi.mocked(apiService.get).mockResolvedValue({
        success: false,
        error: {
          code: 404,
          message: 'Roadmap JSON not found',
        },
      });

      await expect(roadmapService.getRoadmapJson(999)).rejects.toThrow('Roadmap JSON not found');
    });

    it('should handle different roadmap IDs', async () => {
      const mockJson1: MockRoadmapJson = { id: 1, name: 'Roadmap 1', nodes: [], edges: [] };
      const mockJson2: MockRoadmapJson = { id: 2, name: 'Roadmap 2', nodes: [], edges: [] };

      vi.mocked(apiService.get)
        .mockResolvedValueOnce(createMockApiResponse(mockJson1))
        .mockResolvedValueOnce(createMockApiResponse(mockJson2));

      const result1 = await roadmapService.getRoadmapJson(1);
      const result2 = await roadmapService.getRoadmapJson(2);

      expect(result1.id).toBe(1);
      expect(result2.id).toBe(2);
      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/1/json');
      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/2/json');
    });
  });

  describe('Unit: getRoadmapView Function', () => {
    interface MockRoadmapViewNode {
      node_key: string;
      name: string;
      description: string;
      node_type: string;
      position_x: number;
      position_y: number;
      parent_node_key: string | null;
      data_json: Record<string, unknown> | null;
    }

    interface MockRoadmapViewEdge {
      edge_key: string;
      source_node_key: string;
      target_node_key: string;
      source_handle: string | null;
      target_handle: string | null;
      edge_type: string;
      data_json: Record<string, unknown> | null;
    }

    interface MockRoadmapViewData {
      id: number;
      name: string;
      description: string;
      nodes: MockRoadmapViewNode[];
      edges: MockRoadmapViewEdge[];
    }

    const createMockRoadmapViewSuccess = (
      overrides?: Partial<MockRoadmapViewData>
    ): RoadmapViewApiResponse => ({
      success: true,
      data: {
        id: 1,
        name: 'Test Roadmap',
        description: 'Test description',
        nodes: [
          {
            node_key: 'node-1',
            name: 'Node 1',
            description: 'Node 1 description',
            node_type: 'default',
            position_x: 100,
            position_y: 200,
            parent_node_key: null,
            data_json: null,
          },
        ],
        edges: [
          {
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            source_handle: null,
            target_handle: null,
            edge_type: 'default',
            data_json: null,
          },
        ],
        ...overrides,
      },
      error: null,
      meta: null,
    });

    const createMockRoadmapViewError = (
      message: string = 'Roadmap view not found',
      errors: Array<{ status: number; code: string; message: string }> = [
        { status: 404, code: 'NOT_FOUND', message },
      ]
    ): RoadmapViewApiResponse => ({
      success: false,
      message,
      errors,
      meta: null,
    });

    it('should call get API with correct builder endpoint and ID', async () => {
      const mockResponse = createMockRoadmapViewSuccess();
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      await roadmapService.getRoadmapView(1);

      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/builder/1');
    });

    it('should return roadmap view data on successful API call', async () => {
      const mockResponse = createMockRoadmapViewSuccess();
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result).toEqual(mockResponse);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toBeDefined();
        expect(result.data.id).toBe(1);
        expect(result.data.name).toBe('Test Roadmap');
        expect(result.data.nodes).toHaveLength(1);
        expect(result.data.edges).toHaveLength(1);
      }
    });

    it('should return roadmap view with multiple nodes and edges', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        nodes: [
          {
            node_key: 'node-1',
            name: 'Node 1',
            description: 'Description 1',
            node_type: 'default',
            position_x: 100,
            position_y: 200,
            parent_node_key: null,
            data_json: null,
          },
          {
            node_key: 'node-2',
            name: 'Node 2',
            description: 'Description 2',
            node_type: 'default',
            position_x: 300,
            position_y: 400,
            parent_node_key: 'node-1',
            data_json: { level: 2 },
          },
        ],
        edges: [
          {
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            source_handle: 'output',
            target_handle: 'input',
            edge_type: 'default',
            data_json: null,
          },
        ],
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.nodes).toHaveLength(2);
        expect(result.data.edges).toHaveLength(1);
        expect(result.data.nodes[1]?.parent_node_key).toBe('node-1');
        expect(result.data.nodes[1]?.data_json).toEqual({ level: 2 });
      }
    });

    it('should return roadmap view with empty nodes and edges', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        nodes: [],
        edges: [],
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.nodes).toEqual([]);
        expect(result.data.edges).toEqual([]);
      }
    });

    it('should handle roadmap view with null data_json fields', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        nodes: [
          {
            node_key: 'node-1',
            name: 'Node 1',
            description: 'Description',
            node_type: 'default',
            position_x: 0,
            position_y: 0,
            parent_node_key: null,
            data_json: null,
          },
        ],
        edges: [
          {
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            source_handle: null,
            target_handle: null,
            edge_type: 'default',
            data_json: null,
          },
        ],
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.nodes[0]?.data_json).toBeNull();
        expect(result.data.edges[0]?.data_json).toBeNull();
      }
    });

    it('should return error response when API call fails', async () => {
      const mockErrorResponse = createMockRoadmapViewError('Roadmap view not found');
      vi.mocked(apiService.get).mockResolvedValue(mockErrorResponse);

      const result = await roadmapService.getRoadmapView(999);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.message).toBe('Roadmap view not found');
        expect(result.errors).toBeDefined();
        expect(result.errors[0]?.status).toBe(404);
        expect(result.errors[0]?.code).toBe('NOT_FOUND');
      }
    });

    it('should handle error response with multiple error items', async () => {
      const mockErrorResponse = createMockRoadmapViewError('Validation failed', [
        { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid roadmap ID' },
        { status: 400, code: 'VALIDATION_ERROR', message: 'ID must be positive' },
      ]);
      vi.mocked(apiService.get).mockResolvedValue(mockErrorResponse);

      const result = await roadmapService.getRoadmapView(0);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors).toHaveLength(2);
        expect(result.errors[0]?.code).toBe('VALIDATION_ERROR');
      }
    });

    it('should handle different roadmap IDs', async () => {
      const mockResponse1 = createMockRoadmapViewSuccess({ id: 1, name: 'Roadmap 1' });
      const mockResponse2 = createMockRoadmapViewSuccess({ id: 2, name: 'Roadmap 2' });

      vi.mocked(apiService.get)
        .mockResolvedValueOnce(mockResponse1)
        .mockResolvedValueOnce(mockResponse2);

      const result1 = await roadmapService.getRoadmapView(1);
      const result2 = await roadmapService.getRoadmapView(2);

      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/builder/1');
      expect(apiService.get).toHaveBeenCalledWith('/api/roadmaps/builder/2');

      if (result1.success && result2.success) {
        expect(result1.data.id).toBe(1);
        expect(result1.data.name).toBe('Roadmap 1');
        expect(result2.data.id).toBe(2);
        expect(result2.data.name).toBe('Roadmap 2');
      }
    });

    it('should handle roadmap view with complex data_json', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        nodes: [
          {
            node_key: 'node-1',
            name: 'Complex Node',
            description: 'Description',
            node_type: 'custom',
            position_x: 100,
            position_y: 200,
            parent_node_key: null,
            data_json: {
              level: 1,
              resources: ['resource1', 'resource2'],
              metadata: {
                difficulty: 'hard',
                duration: 120,
              },
            },
          },
        ],
        edges: [],
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.nodes[0]?.data_json).toEqual({
          level: 1,
          resources: ['resource1', 'resource2'],
          metadata: {
            difficulty: 'hard',
            duration: 120,
          },
        });
      }
    });

    it('should handle roadmap view with description field', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        description: 'This is a detailed roadmap description',
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.description).toBe('This is a detailed roadmap description');
      }
    });

    it('should handle roadmap view with empty description', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        description: '',
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.description).toBe('');
      }
    });

    it('should handle exception during API call', async () => {
      const error = new Error('Network error');
      vi.mocked(apiService.get).mockRejectedValue(error);

      await expect(roadmapService.getRoadmapView(1)).rejects.toThrow('Network error');
    });

    it('should handle exception with status property', async () => {
      const error = new Error('API error') as Error & { status?: number };
      error.status = 500;
      vi.mocked(apiService.get).mockRejectedValue(error);

      await expect(roadmapService.getRoadmapView(1)).rejects.toThrow('API error');
    });

    it('should handle roadmap view with nodes having parent relationships', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        nodes: [
          {
            node_key: 'node-1',
            name: 'Parent Node',
            description: 'Parent',
            node_type: 'default',
            position_x: 100,
            position_y: 100,
            parent_node_key: null,
            data_json: null,
          },
          {
            node_key: 'node-2',
            name: 'Child Node 1',
            description: 'Child 1',
            node_type: 'default',
            position_x: 200,
            position_y: 200,
            parent_node_key: 'node-1',
            data_json: null,
          },
          {
            node_key: 'node-3',
            name: 'Child Node 2',
            description: 'Child 2',
            node_type: 'default',
            position_x: 200,
            position_y: 300,
            parent_node_key: 'node-1',
            data_json: null,
          },
        ],
        edges: [
          {
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            source_handle: null,
            target_handle: null,
            edge_type: 'default',
            data_json: null,
          },
          {
            edge_key: 'edge-2',
            source_node_key: 'node-1',
            target_node_key: 'node-3',
            source_handle: null,
            target_handle: null,
            edge_type: 'default',
            data_json: null,
          },
        ],
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        const parentNode = result.data.nodes.find((n) => n.parent_node_key === null);
        const childNodes = result.data.nodes.filter((n) => n.parent_node_key === 'node-1');

        expect(parentNode).toBeDefined();
        expect(parentNode?.node_key).toBe('node-1');
        expect(childNodes).toHaveLength(2);
        expect(result.data.edges).toHaveLength(2);
      }
    });

    it('should handle roadmap view with different node types', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        nodes: [
          {
            node_key: 'node-1',
            name: 'Start Node',
            description: 'Start',
            node_type: 'start',
            position_x: 0,
            position_y: 0,
            parent_node_key: null,
            data_json: null,
          },
          {
            node_key: 'node-2',
            name: 'Process Node',
            description: 'Process',
            node_type: 'process',
            position_x: 100,
            position_y: 100,
            parent_node_key: null,
            data_json: null,
          },
          {
            node_key: 'node-3',
            name: 'End Node',
            description: 'End',
            node_type: 'end',
            position_x: 200,
            position_y: 200,
            parent_node_key: null,
            data_json: null,
          },
        ],
        edges: [],
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        const nodeTypes = result.data.nodes.map((n) => n.node_type);
        expect(nodeTypes).toContain('start');
        expect(nodeTypes).toContain('process');
        expect(nodeTypes).toContain('end');
      }
    });

    it('should handle roadmap view with different edge types', async () => {
      const mockResponse = createMockRoadmapViewSuccess({
        nodes: [
          {
            node_key: 'node-1',
            name: 'Node 1',
            description: 'Node 1',
            node_type: 'default',
            position_x: 0,
            position_y: 0,
            parent_node_key: null,
            data_json: null,
          },
          {
            node_key: 'node-2',
            name: 'Node 2',
            description: 'Node 2',
            node_type: 'default',
            position_x: 100,
            position_y: 100,
            parent_node_key: null,
            data_json: null,
          },
        ],
        edges: [
          {
            edge_key: 'edge-1',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            source_handle: 'output',
            target_handle: 'input',
            edge_type: 'smoothstep',
            data_json: { animated: true },
          },
          {
            edge_key: 'edge-2',
            source_node_key: 'node-1',
            target_node_key: 'node-2',
            source_handle: 'output-2',
            target_handle: 'input-2',
            edge_type: 'straight',
            data_json: null,
          },
        ],
      });
      vi.mocked(apiService.get).mockResolvedValue(mockResponse);

      const result = await roadmapService.getRoadmapView(1);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.edges[0]?.edge_type).toBe('smoothstep');
        expect(result.data.edges[0]?.data_json).toEqual({ animated: true });
        expect(result.data.edges[1]?.edge_type).toBe('straight');
        expect(result.data.edges[1]?.source_handle).toBe('output-2');
        expect(result.data.edges[1]?.target_handle).toBe('input-2');
      }
    });
  });
});

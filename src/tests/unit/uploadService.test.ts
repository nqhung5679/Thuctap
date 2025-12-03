import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as uploadService from '@/shared/services/uploadService';
import * as apiService from '@/services/api';
import { API_ENDPOINTS } from '@/shared/constants';
import type { UploadResponse, UploadBucket } from '@/shared/services/uploadService';

vi.mock('@/services/api', () => ({
  post: vi.fn(),
}));

global.FormData = class FormData {
  private data: Map<string, any> = new Map();
  
  append(key: string, value: any): void {
    this.data.set(key, value);
  }
  
  get(key: string): any {
    return this.data.get(key);
  }
  
  has(key: string): boolean {
    return this.data.has(key);
  }
  
  delete(key: string): void {
    this.data.delete(key);
  }
} as any;

describe('uploadService - Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const createMockFile = (name: string = 'test.jpg', type: string = 'image/jpeg', size: number = 1024): File => {
    const blob = new Blob(['test content'], { type });
    return new File([blob], name, { type, lastModified: Date.now() });
  };

  const createMockUploadResponse = (overrides?: Partial<UploadResponse>): UploadResponse => ({
    fileName: 'test.jpg',
    contentType: 'image/jpeg',
    size: 1024,
    url: 'https://example.com/uploads/test.jpg',
    ...overrides,
  });

  describe('uploadFile', () => {
    it('should upload file successfully with roadmap-avatar bucket', async () => {
      const file = createMockFile('roadmap.jpg', 'image/jpeg');
      const mockResponse = createMockUploadResponse({
        fileName: 'roadmap.jpg',
        url: 'https://example.com/uploads/roadmap-avatar/roadmap.jpg',
      });

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      const result = await uploadService.uploadFile(file, 'roadmap-avatar');

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      const endpoint = callArgs?.[0] as string;
      expect(endpoint).toContain('roadmap-avatar');
      expect(result).toEqual(mockResponse);
      expect(result.fileName).toBe('roadmap.jpg');
    });

    it('should upload file successfully with user-avatar bucket', async () => {
      const file = createMockFile('avatar.png', 'image/png');
      const mockResponse = createMockUploadResponse({
        fileName: 'avatar.png',
        contentType: 'image/png',
        url: 'https://example.com/uploads/user-avatar/avatar.png',
      });

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      const result = await uploadService.uploadFile(file, 'user-avatar');

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      expect(callArgs?.[0]).toContain('user-avatar');
      expect(result).toEqual(mockResponse);
    });

    it('should upload file successfully with temp bucket', async () => {
      const file = createMockFile('temp.pdf', 'application/pdf');
      const mockResponse = createMockUploadResponse({
        fileName: 'temp.pdf',
        contentType: 'application/pdf',
        url: 'https://example.com/uploads/temp/temp.pdf',
      });

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      const result = await uploadService.uploadFile(file, 'temp');

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      expect(callArgs?.[0]).toContain('temp');
      expect(result).toEqual(mockResponse);
    });

    it('should create FormData with file appended', async () => {
      const file = createMockFile('test.jpg', 'image/jpeg');
      const mockResponse = createMockUploadResponse();

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      await uploadService.uploadFile(file, 'roadmap-avatar');

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      const formData = callArgs?.[1] as FormData;
      expect(formData).toBeInstanceOf(FormData);
      expect(formData.get('file')).toBe(file);
    });

    it('should replace :bucket placeholder in endpoint', async () => {
      const file = createMockFile();
      const mockResponse = createMockUploadResponse();

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      await uploadService.uploadFile(file, 'user-avatar');

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      const endpoint = callArgs?.[0] as string;
      expect(endpoint).not.toContain(':bucket');
      expect(endpoint).toContain('user-avatar');
    });

    it('should throw error when API call fails', async () => {
      const file = createMockFile();
      const apiResponse = {
        success: false,
        data: null,
        error: {
          code: 400,
          message: 'Invalid file type',
        },
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      await expect(uploadService.uploadFile(file, 'roadmap-avatar')).rejects.toThrow('Invalid file type');
    });

    it('should throw error with default message when error message is missing', async () => {
      const file = createMockFile();
      const apiResponse = {
        success: false,
        data: null,
        error: {
          code: 500,
        },
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      await expect(uploadService.uploadFile(file, 'roadmap-avatar')).rejects.toThrow('API request failed');
    });

    it('should handle network error', async () => {
      const file = createMockFile();
      const networkError = new Error('Network error');
      vi.mocked(apiService.post).mockRejectedValue(networkError);

      await expect(uploadService.uploadFile(file, 'roadmap-avatar')).rejects.toThrow('Network error');
    });

    it('should handle different file types', async () => {
      const fileTypes = [
        { name: 'image.jpg', type: 'image/jpeg' },
        { name: 'image.png', type: 'image/png' },
        { name: 'image.gif', type: 'image/gif' },
        { name: 'document.pdf', type: 'application/pdf' },
      ];

      for (const fileType of fileTypes) {
        const file = createMockFile(fileType.name, fileType.type);
        const mockResponse = createMockUploadResponse({
          fileName: fileType.name,
          contentType: fileType.type,
        });

        const apiResponse = {
          success: true,
          data: mockResponse,
          error: null,
        };

        vi.mocked(apiService.post).mockResolvedValue(apiResponse);

        const result = await uploadService.uploadFile(file, 'temp');

        expect(result.contentType).toBe(fileType.type);
        expect(result.fileName).toBe(fileType.name);
      }
    });

    it('should handle large files', async () => {
      const largeFile = createMockFile('large.jpg', 'image/jpeg', 10 * 1024 * 1024);
      const mockResponse = createMockUploadResponse({
        fileName: 'large.jpg',
        size: 10 * 1024 * 1024,
      });

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      const result = await uploadService.uploadFile(largeFile, 'roadmap-avatar');

      expect(result.size).toBe(10 * 1024 * 1024);
    });
  });

  describe('uploadUserAvatar', () => {
    it('should call uploadFile with user-avatar bucket', async () => {
      const file = createMockFile('avatar.jpg', 'image/jpeg');
      const mockResponse = createMockUploadResponse({
        fileName: 'avatar.jpg',
        url: 'https://example.com/uploads/user-avatar/avatar.jpg',
      });

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      const result = await uploadService.uploadUserAvatar(file);

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      const endpoint = callArgs?.[0] as string;
      expect(endpoint).toContain('user-avatar');
      expect(result).toEqual(mockResponse);
    });

    it('should handle upload errors', async () => {
      const file = createMockFile();
      const apiResponse = {
        success: false,
        data: null,
        error: {
          code: 400,
          message: 'File too large',
        },
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      await expect(uploadService.uploadUserAvatar(file)).rejects.toThrow('File too large');
    });
  });

  describe('uploadRoadmapAvatar', () => {
    it('should call uploadFile with roadmap-avatar bucket', async () => {
      const file = createMockFile('roadmap.jpg', 'image/jpeg');
      const mockResponse = createMockUploadResponse({
        fileName: 'roadmap.jpg',
        url: 'https://example.com/uploads/roadmap-avatar/roadmap.jpg',
      });

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      const result = await uploadService.uploadRoadmapAvatar(file);

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      const endpoint = callArgs?.[0] as string;
      expect(endpoint).toContain('roadmap-avatar');
      expect(result).toEqual(mockResponse);
    });

    it('should handle upload errors', async () => {
      const file = createMockFile();
      const apiResponse = {
        success: false,
        data: null,
        error: {
          code: 400,
          message: 'Invalid image format',
        },
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      await expect(uploadService.uploadRoadmapAvatar(file)).rejects.toThrow('Invalid image format');
    });
  });

  describe('uploadTempFile', () => {
    it('should call uploadFile with temp bucket', async () => {
      const file = createMockFile('temp.pdf', 'application/pdf');
      const mockResponse = createMockUploadResponse({
        fileName: 'temp.pdf',
        contentType: 'application/pdf',
        url: 'https://example.com/uploads/temp/temp.pdf',
      });

      const apiResponse = {
        success: true,
        data: mockResponse,
        error: null,
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      const result = await uploadService.uploadTempFile(file);

      expect(apiService.post).toHaveBeenCalled();
      const callArgs = vi.mocked(apiService.post).mock.calls[0];
      const endpoint = callArgs?.[0] as string;
      expect(endpoint).toContain('temp');
      expect(result).toEqual(mockResponse);
    });

    it('should handle upload errors', async () => {
      const file = createMockFile();
      const apiResponse = {
        success: false,
        data: null,
        error: {
          code: 500,
          message: 'Upload failed',
        },
      };

      vi.mocked(apiService.post).mockResolvedValue(apiResponse);

      await expect(uploadService.uploadTempFile(file)).rejects.toThrow('Upload failed');
    });
  });
});


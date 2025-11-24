/**
 * Mock Roadmap Service
 * Mock service for development without backend
 * Based on API documentation structure
 */

import type { Roadmap, RoadmapListResponse, RoadmapFilters, RoadmapJson } from '../types'
import { PAGINATION } from '@/shared/constants'

// Mock delay to simulate network request
const MOCK_DELAY = 500

// Mock roadmaps data
const mockRoadmaps: Roadmap[] = [
  // Frontend Category
  {
    id: 1,
    name: 'Lộ trình React.js từ Zero đến Hero',
    avatar_url: 'https://example.com/avatars/roadmap-react.png',
    created_at: '2025-11-20T08:00:00.000Z',
    updated_at: '2025-11-20T08:00:00.000Z',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 3, name: 'JavaScript' },
      { id: 6, name: 'React' },
    ],
    icon: '⚛️',
    description: 'Học React.js từ cơ bản đến nâng cao với các dự án thực tế',
  },
  {
    id: 2,
    name: 'Lộ trình Vue.js Mastery',
    avatar_url: 'https://example.com/avatars/roadmap-vue.png',
    created_at: '2025-11-19T07:30:00.000Z',
    updated_at: '2025-11-19T07:30:00.000Z',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 7, name: 'Vue.js' },
    ],
    icon: '🟢',
    description: 'Master Vue.js framework với Composition API và Vue 3',
  },
  {
    id: 3,
    name: 'Lộ trình Angular Complete Guide',
    avatar_url: 'https://example.com/avatars/roadmap-angular.png',
    created_at: '2025-11-18T06:00:00.000Z',
    updated_at: '2025-11-18T06:00:00.000Z',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 8, name: 'Angular' },
      { id: 9, name: 'TypeScript' },
    ],
  },
  {
    id: 4,
    name: 'Lộ trình Modern CSS & SCSS',
    avatar_url: 'https://example.com/avatars/roadmap-css.png',
    created_at: '2025-11-17T05:00:00.000Z',
    updated_at: '2025-11-17T05:00:00.000Z',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 10, name: 'CSS' },
    ],
  },
  {
    id: 5,
    name: 'Lộ trình TypeScript cho Frontend',
    avatar_url: 'https://example.com/avatars/roadmap-typescript.png',
    created_at: '2025-11-16T04:00:00.000Z',
    updated_at: '2025-11-16T04:00:00.000Z',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 9, name: 'TypeScript' },
    ],
  },
  // Backend Category
  {
    id: 6,
    name: 'Lộ trình Node.js & Express.js',
    avatar_url: 'https://example.com/avatars/roadmap-nodejs.png',
    created_at: '2025-11-15T03:00:00.000Z',
    updated_at: '2025-11-15T03:00:00.000Z',
    category: {
      id: 2,
      name: 'Backend',
    },
    tags: [
      { id: 2, name: 'Backend' },
      { id: 5, name: 'Node.js' },
      { id: 11, name: 'Express' },
    ],
  },
  {
    id: 7,
    name: 'Lộ trình Python & Django',
    avatar_url: 'https://example.com/avatars/roadmap-django.png',
    created_at: '2025-11-14T02:00:00.000Z',
    updated_at: '2025-11-14T02:00:00.000Z',
    category: {
      id: 2,
      name: 'Backend',
    },
    tags: [
      { id: 2, name: 'Backend' },
      { id: 4, name: 'Python' },
      { id: 12, name: 'Django' },
    ],
  },
  {
    id: 8,
    name: 'Lộ trình Java Spring Boot',
    avatar_url: 'https://example.com/avatars/roadmap-spring.png',
    created_at: '2025-11-13T01:00:00.000Z',
    updated_at: '2025-11-13T01:00:00.000Z',
    category: {
      id: 2,
      name: 'Backend',
    },
    tags: [
      { id: 2, name: 'Backend' },
      { id: 13, name: 'Java' },
      { id: 14, name: 'Spring Boot' },
    ],
  },
  {
    id: 9,
    name: 'Lộ trình PHP & Laravel',
    avatar_url: 'https://example.com/avatars/roadmap-laravel.png',
    created_at: '2025-11-12T00:00:00.000Z',
    updated_at: '2025-11-12T00:00:00.000Z',
    category: {
      id: 2,
      name: 'Backend',
    },
    tags: [
      { id: 2, name: 'Backend' },
      { id: 15, name: 'PHP' },
      { id: 16, name: 'Laravel' },
    ],
  },
  {
    id: 10,
    name: 'Lộ trình Go (Golang) Backend',
    avatar_url: 'https://example.com/avatars/roadmap-go.png',
    created_at: '2025-11-11T23:00:00.000Z',
    updated_at: '2025-11-11T23:00:00.000Z',
    category: {
      id: 2,
      name: 'Backend',
    },
    tags: [
      { id: 2, name: 'Backend' },
      { id: 17, name: 'Go' },
    ],
  },
  // Fullstack Category
  {
    id: 11,
    name: 'Lộ trình MERN Stack (MongoDB, Express, React, Node)',
    avatar_url: 'https://example.com/avatars/roadmap-mern.png',
    created_at: '2025-11-10T22:00:00.000Z',
    updated_at: '2025-11-10T22:00:00.000Z',
    category: {
      id: 3,
      name: 'Fullstack',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 2, name: 'Backend' },
      { id: 6, name: 'React' },
      { id: 5, name: 'Node.js' },
    ],
  },
  {
    id: 12,
    name: 'Lộ trình MEAN Stack (MongoDB, Express, Angular, Node)',
    avatar_url: 'https://example.com/avatars/roadmap-mean.png',
    created_at: '2025-11-09T21:00:00.000Z',
    updated_at: '2025-11-09T21:00:00.000Z',
    category: {
      id: 3,
      name: 'Fullstack',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 2, name: 'Backend' },
      { id: 8, name: 'Angular' },
      { id: 5, name: 'Node.js' },
    ],
  },
  {
    id: 13,
    name: 'Lộ trình Phát triển Web Fullstack với Next.js',
    avatar_url: 'https://example.com/avatars/roadmap-nextjs.png',
    created_at: '2025-11-08T20:00:00.000Z',
    updated_at: '2025-11-08T20:00:00.000Z',
    category: {
      id: 3,
      name: 'Fullstack',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 2, name: 'Backend' },
      { id: 6, name: 'React' },
      { id: 18, name: 'Next.js' },
    ],
  },
  {
    id: 14,
    name: 'Lộ trình Fullstack với Python & React',
    avatar_url: 'https://example.com/avatars/roadmap-python-react.png',
    created_at: '2025-11-07T19:00:00.000Z',
    updated_at: '2025-11-07T19:00:00.000Z',
    category: {
      id: 3,
      name: 'Fullstack',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 2, name: 'Backend' },
      { id: 4, name: 'Python' },
      { id: 6, name: 'React' },
    ],
  },
  {
    id: 15,
    name: 'Lộ trình Fullstack với Java & Vue.js',
    avatar_url: 'https://example.com/avatars/roadmap-java-vue.png',
    created_at: '2025-11-06T18:00:00.000Z',
    updated_at: '2025-11-06T18:00:00.000Z',
    category: {
      id: 3,
      name: 'Fullstack',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 2, name: 'Backend' },
      { id: 13, name: 'Java' },
      { id: 7, name: 'Vue.js' },
    ],
  },
  // DevOps Category
  {
    id: 16,
    name: 'Lộ trình Docker & Containerization',
    avatar_url: 'https://example.com/avatars/roadmap-docker.png',
    created_at: '2025-11-05T17:00:00.000Z',
    updated_at: '2025-11-05T17:00:00.000Z',
    category: {
      id: 4,
      name: 'DevOps',
    },
    tags: [
      { id: 19, name: 'Docker' },
      { id: 20, name: 'DevOps' },
    ],
  },
  {
    id: 17,
    name: 'Lộ trình Kubernetes Mastery',
    avatar_url: 'https://example.com/avatars/roadmap-kubernetes.png',
    created_at: '2025-11-04T16:00:00.000Z',
    updated_at: '2025-11-04T16:00:00.000Z',
    category: {
      id: 4,
      name: 'DevOps',
    },
    tags: [
      { id: 21, name: 'Kubernetes' },
      { id: 20, name: 'DevOps' },
      { id: 19, name: 'Docker' },
    ],
  },
  {
    id: 18,
    name: 'Lộ trình AWS Cloud Practitioner',
    avatar_url: 'https://example.com/avatars/roadmap-aws.png',
    created_at: '2025-11-03T15:00:00.000Z',
    updated_at: '2025-11-03T15:00:00.000Z',
    category: {
      id: 4,
      name: 'DevOps',
    },
    tags: [
      { id: 22, name: 'AWS' },
      { id: 20, name: 'DevOps' },
      { id: 23, name: 'Cloud' },
    ],
  },
  {
    id: 19,
    name: 'Lộ trình CI/CD với Jenkins & GitLab',
    avatar_url: 'https://example.com/avatars/roadmap-cicd.png',
    created_at: '2025-11-02T14:00:00.000Z',
    updated_at: '2025-11-02T14:00:00.000Z',
    category: {
      id: 4,
      name: 'DevOps',
    },
    tags: [
      { id: 24, name: 'CI/CD' },
      { id: 20, name: 'DevOps' },
      { id: 25, name: 'Jenkins' },
    ],
  },
  {
    id: 20,
    name: 'Lộ trình Terraform Infrastructure as Code',
    avatar_url: 'https://example.com/avatars/roadmap-terraform.png',
    created_at: '2025-11-01T13:00:00.000Z',
    updated_at: '2025-11-01T13:00:00.000Z',
    category: {
      id: 4,
      name: 'DevOps',
    },
    tags: [
      { id: 26, name: 'Terraform' },
      { id: 20, name: 'DevOps' },
      { id: 23, name: 'Cloud' },
    ],
  },
  // Mobile Category
  {
    id: 21,
    name: 'Lộ trình React Native Mobile Development',
    avatar_url: 'https://example.com/avatars/roadmap-react-native.png',
    created_at: '2025-10-31T12:00:00.000Z',
    updated_at: '2025-10-31T12:00:00.000Z',
    category: {
      id: 5,
      name: 'Mobile',
    },
    tags: [
      { id: 27, name: 'Mobile' },
      { id: 6, name: 'React' },
      { id: 28, name: 'React Native' },
    ],
  },
  {
    id: 22,
    name: 'Lộ trình Flutter Development',
    avatar_url: 'https://example.com/avatars/roadmap-flutter.png',
    created_at: '2025-10-30T11:00:00.000Z',
    updated_at: '2025-10-30T11:00:00.000Z',
    category: {
      id: 5,
      name: 'Mobile',
    },
    tags: [
      { id: 27, name: 'Mobile' },
      { id: 29, name: 'Flutter' },
      { id: 30, name: 'Dart' },
    ],
  },
  {
    id: 23,
    name: 'Lộ trình iOS Development với Swift',
    avatar_url: 'https://example.com/avatars/roadmap-ios.png',
    created_at: '2025-10-29T10:00:00.000Z',
    updated_at: '2025-10-29T10:00:00.000Z',
    category: {
      id: 5,
      name: 'Mobile',
    },
    tags: [
      { id: 27, name: 'Mobile' },
      { id: 31, name: 'iOS' },
      { id: 32, name: 'Swift' },
    ],
  },
  {
    id: 24,
    name: 'Lộ trình Android Development với Kotlin',
    avatar_url: 'https://example.com/avatars/roadmap-android.png',
    created_at: '2025-10-28T09:00:00.000Z',
    updated_at: '2025-10-28T09:00:00.000Z',
    category: {
      id: 5,
      name: 'Mobile',
    },
    tags: [
      { id: 27, name: 'Mobile' },
      { id: 33, name: 'Android' },
      { id: 34, name: 'Kotlin' },
    ],
  },
  {
    id: 25,
    name: 'Lộ trình Ionic Cross-platform Mobile',
    avatar_url: 'https://example.com/avatars/roadmap-ionic.png',
    created_at: '2025-10-27T08:00:00.000Z',
    updated_at: '2025-10-27T08:00:00.000Z',
    category: {
      id: 5,
      name: 'Mobile',
    },
    tags: [
      { id: 27, name: 'Mobile' },
      { id: 35, name: 'Ionic' },
      { id: 36, name: 'Angular' },
    ],
  },
  // Additional Frontend roadmaps
  {
    id: 26,
    name: 'Lộ trình JavaScript Fundamentals',
    avatar_url: 'https://example.com/avatars/roadmap-js.png',
    created_at: '2025-10-26T07:00:00.000Z',
    updated_at: '2025-10-26T07:00:00.000Z',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 3, name: 'JavaScript' },
    ],
  },
  {
    id: 27,
    name: 'Lộ trình Web Performance Optimization',
    avatar_url: 'https://example.com/avatars/roadmap-performance.png',
    created_at: '2025-10-25T06:00:00.000Z',
    updated_at: '2025-10-25T06:00:00.000Z',
    category: {
      id: 1,
      name: 'Frontend',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 37, name: 'Performance' },
    ],
  },
  // Additional Backend roadmaps
  {
    id: 28,
    name: 'Lộ trình RESTful API Design',
    avatar_url: 'https://example.com/avatars/roadmap-api.png',
    created_at: '2025-10-24T05:00:00.000Z',
    updated_at: '2025-10-24T05:00:00.000Z',
    category: {
      id: 2,
      name: 'Backend',
    },
    tags: [
      { id: 2, name: 'Backend' },
      { id: 38, name: 'API' },
      { id: 39, name: 'REST' },
    ],
  },
  {
    id: 29,
    name: 'Lộ trình GraphQL Development',
    avatar_url: 'https://example.com/avatars/roadmap-graphql.png',
    created_at: '2025-10-23T04:00:00.000Z',
    updated_at: '2025-10-23T04:00:00.000Z',
    category: {
      id: 2,
      name: 'Backend',
    },
    tags: [
      { id: 2, name: 'Backend' },
      { id: 40, name: 'GraphQL' },
    ],
  },
  // Additional Fullstack roadmaps
  {
    id: 30,
    name: 'Lộ trình Fullstack với NestJS & React',
    avatar_url: 'https://example.com/avatars/roadmap-nestjs.png',
    created_at: '2025-10-22T03:00:00.000Z',
    updated_at: '2025-10-22T03:00:00.000Z',
    category: {
      id: 3,
      name: 'Fullstack',
    },
    tags: [
      { id: 1, name: 'Frontend' },
      { id: 2, name: 'Backend' },
      { id: 41, name: 'NestJS' },
      { id: 6, name: 'React' },
    ],
  },
]

// Mock roadmap JSON data for builder
const mockRoadmapJson = {
  id: 10,
  name: 'Lộ trình Phát triển Web Fullstack',
  nodes: [
    {
      id: 'node-1',
      x: 100,
      y: 100,
      title: 'HTML & CSS Basics',
      description: 'Learn HTML and CSS fundamentals',
      level: 1,
    },
    {
      id: 'node-2',
      x: 300,
      y: 100,
      title: 'JavaScript Basics',
      description: 'Learn JavaScript fundamentals',
      level: 1,
    },
    {
      id: 'node-3',
      x: 200,
      y: 250,
      title: 'React Framework',
      description: 'Learn React framework',
      level: 2,
      parentId: 'node-2',
    },
  ],
  edges: [
    { from: 'node-1', to: 'node-3' },
    { from: 'node-2', to: 'node-3' },
  ],
}

/**
 * Simulate network delay
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Filter roadmaps based on filters
 */
function filterRoadmaps(roadmaps: Roadmap[], filters?: RoadmapFilters): Roadmap[] {
  let filtered = [...roadmaps]

  if (filters?.keyword) {
    const keyword = filters.keyword.toLowerCase()
    filtered = filtered.filter(
      (roadmap) =>
        roadmap.name.toLowerCase().includes(keyword) ||
        roadmap.category.name.toLowerCase().includes(keyword) ||
        roadmap.tags.some((tag) => tag.name.toLowerCase().includes(keyword))
    )
  }

  if (filters?.tag) {
    filtered = filtered.filter((roadmap) =>
      roadmap.tags.some((tag) => tag.name.toLowerCase() === filters.tag?.toLowerCase())
    )
  }

  if (filters?.category) {
    filtered = filtered.filter(
      (roadmap) => roadmap.category.name.toLowerCase() === filters.category?.toLowerCase()
    )
  }

  return filtered
}

/**
 * Get list of roadmaps (mock)
 */
export async function getRoadmaps(filters?: RoadmapFilters): Promise<RoadmapListResponse> {
  await delay(MOCK_DELAY)

  let filtered = filterRoadmaps(mockRoadmaps, filters)
  const totalRecords = filtered.length

  // Pagination
  const page = filters?.page || 1
  const perPage = filters?.per_page || PAGINATION.DEFAULT_PAGE_SIZE
  const startIndex = (page - 1) * perPage
  const endIndex = startIndex + perPage
  const paginated = filtered.slice(startIndex, endIndex)

  // Add author field for search results
  const roadmapsWithAuthor = paginated.map((roadmap) => ({
    ...roadmap,
    author: 'Nguyen A', // Mock author
  }))

  return {
    success: true,
    data: roadmapsWithAuthor,
    error: null,
    meta: {
      pagination: {
        total_records: totalRecords,
        items_count: paginated.length,
        per_page: perPage,
        current_page: page,
        total_pages: Math.ceil(totalRecords / perPage),
      },
    },
  }
}

/**
 * Search roadmaps by keyword (mock)
 */
export async function searchRoadmaps(
  keyword: string,
  page?: number,
  perPage?: number
): Promise<RoadmapListResponse> {
  await delay(MOCK_DELAY)

  const filters: RoadmapFilters = {
    keyword,
    page: page || 1,
    per_page: perPage || PAGINATION.DEFAULT_PAGE_SIZE,
  }

  return getRoadmaps(filters)
}

/**
 * Get roadmap by ID (mock)
 */
export async function getRoadmapById(id: number): Promise<Roadmap> {
  await delay(MOCK_DELAY)

  const roadmap = mockRoadmaps.find((r) => r.id === id)

  if (!roadmap) {
    throw new Error('Roadmap not found')
  }

  return roadmap
}

/**
 * Get roadmap JSON data for builder (mock)
 */
export async function getRoadmapJson(id: number): Promise<RoadmapJson> {
  await delay(MOCK_DELAY)

  // Check if roadmap exists
  const roadmap = mockRoadmaps.find((r) => r.id === id)
  if (!roadmap) {
    throw new Error('Roadmap not found')
  }

  return {
    ...mockRoadmapJson,
    id,
    name: roadmap.name,
  } as RoadmapJson
}


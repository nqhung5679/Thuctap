import { createContext, useContext, useState, useCallback, ReactNode, useRef } from 'react'
import type { Roadmap } from '@/features/roadmap/types'
import type { Category } from '@/features/roadmap/types'
import type { Tag as TagType } from '@/features/tag/types'
import { getRoadmaps } from '@/features/roadmap/services'
import { getCategories } from '@/features/roadmap/services'
import { getTags } from '@/features/tag/services'

interface CacheEntry<T> {
  data: T
  timestamp: number
  loading: boolean
  error: string | null
}

interface RoadmapDataContextValue {
  // Roadmaps
  roadmaps: Roadmap[]
  loadingRoadmaps: boolean
  roadmapsError: string | null
  loadRoadmaps: (force?: boolean) => Promise<void>
  refreshRoadmaps: () => Promise<void>

  // Categories
  categories: Category[]
  loadingCategories: boolean
  categoriesError: string | null
  loadCategories: (force?: boolean) => Promise<void>
  refreshCategories: () => Promise<void>

  // Tags
  tags: TagType[]
  loadingTags: boolean
  tagsError: string | null
  loadTags: (force?: boolean) => Promise<void>
  refreshTags: () => Promise<void>

  // Cache management
  clearCache: () => void
}

const RoadmapDataContext = createContext<RoadmapDataContextValue | undefined>(undefined)

export interface RoadmapDataProviderProps {
  children: ReactNode
  cacheTimeout?: number // Cache timeout in milliseconds (default: 5 minutes)
}

/**
 * RoadmapDataProvider Component
 * Provides cached roadmap, category, and tag data to child components
 * Implements caching with timestamp to avoid unnecessary refetches
 */
export function RoadmapDataProvider({
  children,
  cacheTimeout = 5 * 60 * 1000, // 5 minutes default
}: RoadmapDataProviderProps): React.ReactElement {
  // Roadmaps cache
  const [roadmapsCache, setRoadmapsCache] = useState<CacheEntry<Roadmap[]> | null>(null)
  const roadmapsLoadingRef = useRef<boolean>(false)

  // Categories cache
  const [categoriesCache, setCategoriesCache] = useState<CacheEntry<Category[]> | null>(null)
  const categoriesLoadingRef = useRef<boolean>(false)

  // Tags cache
  const [tagsCache, setTagsCache] = useState<CacheEntry<TagType[]> | null>(null)
  const tagsLoadingRef = useRef<boolean>(false)

  // Check if cache is valid
  const isCacheValid = useCallback(
    (cache: CacheEntry<unknown> | null, force: boolean): boolean => {
      if (force || !cache) return false
      const now = Date.now()
      return now - cache.timestamp < cacheTimeout
    },
    [cacheTimeout]
  )

  // Load roadmaps
  const loadRoadmaps = useCallback(
    async (force = false): Promise<void> => {
      // Return cached data if valid and not forcing refresh
      if (isCacheValid(roadmapsCache, force) && roadmapsCache) {
        return
      }

      // Prevent duplicate requests
      if (roadmapsLoadingRef.current) {
        return
      }

      roadmapsLoadingRef.current = true
      setRoadmapsCache((prev) => ({
        ...prev,
        data: prev?.data || [],
        loading: true,
        error: null,
        timestamp: prev?.timestamp || 0,
      }))

      try {
        const response = await getRoadmaps()
        if (response.success && response.data) {
          setRoadmapsCache({
            data: response.data,
            timestamp: Date.now(),
            loading: false,
            error: null,
          })
        } else {
          // Handle 401 gracefully for public access - don't show error
          const isUnauthorized = response.error?.status === 401
          if (isUnauthorized) {
            // Public access - silently return empty data
            setRoadmapsCache({
              data: [],
              timestamp: Date.now(),
              loading: false,
              error: null,
            })
          } else {
            const errorMessage = response.error?.message || 'Failed to load roadmaps'
            setRoadmapsCache((prev) => ({
              data: prev?.data || [],
              timestamp: prev?.timestamp || 0,
              loading: false,
              error: errorMessage,
            }))
          }
        }
      } catch (err: unknown) {
        // Handle 401 gracefully for public access - don't show error, just return empty array
        const isUnauthorized =
          (err as { status?: number })?.status === 401 ||
          (err as { response?: { status?: number } })?.response?.status === 401
        
        if (isUnauthorized) {
          // Public access - silently return empty data instead of showing error
          setRoadmapsCache({
            data: [],
            timestamp: Date.now(),
            loading: false,
            error: null,
          })
        } else {
          const errorMessage = (err as Error)?.message || 'Failed to load roadmaps'
          setRoadmapsCache((prev) => ({
            data: prev?.data || [],
            timestamp: prev?.timestamp || 0,
            loading: false,
            error: errorMessage,
          }))
        }
      } finally {
        roadmapsLoadingRef.current = false
      }
    },
    [roadmapsCache, isCacheValid]
  )

  // Refresh roadmaps (force reload)
  const refreshRoadmaps = useCallback(async (): Promise<void> => {
    await loadRoadmaps(true)
  }, [loadRoadmaps])

  // Load categories
  const loadCategories = useCallback(
    async (force = false): Promise<void> => {
      if (isCacheValid(categoriesCache, force) && categoriesCache) {
        return
      }

      if (categoriesLoadingRef.current) {
        return
      }

      categoriesLoadingRef.current = true
      setCategoriesCache((prev) => ({
        ...prev,
        data: prev?.data || [],
        loading: true,
        error: null,
        timestamp: prev?.timestamp || 0,
      }))

      try {
        const categoriesData = await getCategories()
        setCategoriesCache({
          data: categoriesData,
          timestamp: Date.now(),
          loading: false,
          error: null,
        })
      } catch (err) {
        // Handle 401 gracefully for public access
        const isUnauthorized =
          (err as { status?: number })?.status === 401 ||
          (err as { response?: { status?: number } })?.response?.status === 401
        
        if (isUnauthorized) {
          // Public access - silently return empty data
          setCategoriesCache({
            data: [],
            timestamp: Date.now(),
            loading: false,
            error: null,
          })
        } else {
          console.error('Error loading categories:', err)
          setCategoriesCache((prev) => ({
            data: prev?.data || [],
            timestamp: prev?.timestamp || 0,
            loading: false,
            error: 'Failed to load categories',
          }))
        }
      } finally {
        categoriesLoadingRef.current = false
      }
    },
    [categoriesCache, isCacheValid]
  )

  // Refresh categories
  const refreshCategories = useCallback(async (): Promise<void> => {
    await loadCategories(true)
  }, [loadCategories])

  // Load tags
  const loadTags = useCallback(
    async (force = false): Promise<void> => {
      if (isCacheValid(tagsCache, force) && tagsCache) {
        return
      }

      if (tagsLoadingRef.current) {
        return
      }

      tagsLoadingRef.current = true
      setTagsCache((prev) => ({
        ...prev,
        data: prev?.data || [],
        loading: true,
        error: null,
        timestamp: prev?.timestamp || 0,
      }))

      try {
        const tagsResponse = await getTags()
        if (tagsResponse.success && tagsResponse.data) {
          setTagsCache({
            data: tagsResponse.data,
            timestamp: Date.now(),
            loading: false,
            error: null,
          })
        } else {
          // Handle 401 gracefully for public access
          const isUnauthorized = tagsResponse.error?.status === 401
          if (isUnauthorized) {
            // Public access - silently return empty data
            setTagsCache({
              data: [],
              timestamp: Date.now(),
              loading: false,
              error: null,
            })
          } else {
            console.error('Failed to fetch tags:', tagsResponse.error)
            setTagsCache((prev) => ({
              data: prev?.data || [],
              timestamp: prev?.timestamp || 0,
              loading: false,
              error: 'Failed to load tags',
            }))
          }
        }
      } catch (err) {
        // Handle 401 gracefully for public access
        const isUnauthorized =
          (err as { status?: number })?.status === 401 ||
          (err as { response?: { status?: number } })?.response?.status === 401
        
        if (isUnauthorized) {
          // Public access - silently return empty data
          setTagsCache({
            data: [],
            timestamp: Date.now(),
            loading: false,
            error: null,
          })
        } else {
          console.error('Error loading tags:', err)
          setTagsCache((prev) => ({
            data: prev?.data || [],
            timestamp: prev?.timestamp || 0,
            loading: false,
            error: 'Failed to load tags',
          }))
        }
      } finally {
        tagsLoadingRef.current = false
      }
    },
    [tagsCache, isCacheValid]
  )

  // Refresh tags
  const refreshTags = useCallback(async (): Promise<void> => {
    await loadTags(true)
  }, [loadTags])

  // Clear all cache
  const clearCache = useCallback((): void => {
    setRoadmapsCache(null)
    setCategoriesCache(null)
    setTagsCache(null)
  }, [])

  const value: RoadmapDataContextValue = {
    roadmaps: roadmapsCache?.data || [],
    loadingRoadmaps: roadmapsCache?.loading || false,
    roadmapsError: roadmapsCache?.error || null,
    loadRoadmaps,
    refreshRoadmaps,

    categories: categoriesCache?.data || [],
    loadingCategories: categoriesCache?.loading || false,
    categoriesError: categoriesCache?.error || null,
    loadCategories,
    refreshCategories,

    tags: tagsCache?.data || [],
    loadingTags: tagsCache?.loading || false,
    tagsError: tagsCache?.error || null,
    loadTags,
    refreshTags,

    clearCache,
  }

  return <RoadmapDataContext.Provider value={value}>{children}</RoadmapDataContext.Provider>
}

/**
 * useRoadmapData Hook
 * Custom hook to access roadmap data context
 */
export function useRoadmapData(): RoadmapDataContextValue {
  const context = useContext(RoadmapDataContext)
  if (context === undefined) {
    throw new Error('useRoadmapData must be used within a RoadmapDataProvider')
  }
  return context
}










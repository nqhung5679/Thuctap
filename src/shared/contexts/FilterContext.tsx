import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'
import type { Category } from '@/features/roadmap/types'
import type { Tag as TagType } from '@/features/tag/types'
import { getCategories } from '@/features/roadmap/services'
import { getTags } from '@/features/tag/services'

export interface FilterState {
  searchText: string
  selectedCategory: string | number
  selectedTags: string[]
}

export interface FilterContextValue {
  // State
  filterState: FilterState
  categories: Category[]
  availableTags: TagType[]
  loadingCategories: boolean
  loadingTags: boolean

  // Actions
  setSearchText: (text: string) => void
  setSelectedCategory: (category: string | number) => void
  setSelectedTags: (tags: string[]) => void
  clearFilters: () => void
  loadCategories: () => Promise<void>
  loadTags: () => Promise<void>
}

const FilterContext = createContext<FilterContextValue | undefined>(undefined)

export interface FilterProviderProps {
  children: ReactNode
  initialFilters?: Partial<FilterState>
}

/**
 * FilterProvider Component
 * Provides filter state and actions to child components
 * Implements lifting state up pattern for shared filter state
 */
export function FilterProvider({
  children,
  initialFilters,
}: FilterProviderProps): React.ReactElement {
  const [filterState, setFilterState] = useState<FilterState>({
    searchText: initialFilters?.searchText || '',
    selectedCategory: initialFilters?.selectedCategory || 'All',
    selectedTags: initialFilters?.selectedTags || [],
  })

  const [categories, setCategories] = useState<Category[]>([])
  const [availableTags, setAvailableTags] = useState<TagType[]>([])
  const [loadingCategories, setLoadingCategories] = useState<boolean>(false)
  const [loadingTags, setLoadingTags] = useState<boolean>(false)

  const setSearchText = useCallback((text: string): void => {
    setFilterState((prev) => ({ ...prev, searchText: text }))
  }, [])

  const setSelectedCategory = useCallback((category: string | number): void => {
    setFilterState((prev) => ({ ...prev, selectedCategory: category }))
  }, [])

  const setSelectedTags = useCallback((tags: string[]): void => {
    setFilterState((prev) => ({ ...prev, selectedTags: tags }))
  }, [])

  const clearFilters = useCallback((): void => {
    setFilterState({
      searchText: '',
      selectedCategory: 'All',
      selectedTags: [],
    })
  }, [])

  const loadCategories = useCallback(async (): Promise<void> => {
    setLoadingCategories(true)
    try {
      const categoriesData = await getCategories()
      setCategories(categoriesData)
    } catch (err) {
      console.error('Error loading categories:', err)
    } finally {
      setLoadingCategories(false)
    }
  }, [])

  const loadTags = useCallback(async (): Promise<void> => {
    setLoadingTags(true)
    try {
      const tagsResponse = await getTags()
      if (tagsResponse.success && tagsResponse.data) {
        setAvailableTags(tagsResponse.data)
      } else {
        console.error('Failed to fetch tags:', tagsResponse.error)
        setAvailableTags([])
      }
    } catch (err) {
      console.error('Error loading tags:', err)
      setAvailableTags([])
    } finally {
      setLoadingTags(false)
    }
  }, [])

  const value: FilterContextValue = {
    filterState,
    categories,
    availableTags,
    loadingCategories,
    loadingTags,
    setSearchText,
    setSelectedCategory,
    setSelectedTags,
    clearFilters,
    loadCategories,
    loadTags,
  }

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
}

/**
 * useFilter Hook
 * Custom hook to access filter context
 */
export function useFilter(): FilterContextValue {
  const context = useContext(FilterContext)
  if (context === undefined) {
    throw new Error('useFilter must be used within a FilterProvider')
  }
  return context
}


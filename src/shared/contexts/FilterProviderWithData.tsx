import { ReactNode, useEffect } from 'react'
import { FilterProvider, useFilter } from './FilterContext'
import { RoadmapDataProvider, useRoadmapData } from './RoadmapDataContext'

interface FilterProviderWithDataInnerProps {
  children: ReactNode
}

/**
 * Inner component that uses both contexts
 * This allows FilterContext to access cached data from RoadmapDataContext
 */
function FilterProviderWithDataInner({
  children,
}: FilterProviderWithDataInnerProps): React.ReactElement {
  const roadmapData = useRoadmapData()
  const filterContext = useFilter()

  // Load data on mount from RoadmapDataContext
  useEffect(() => {
    roadmapData.loadCategories()
    roadmapData.loadTags()
    roadmapData.loadRoadmaps()
  }, [roadmapData])

  // Sync FilterContext with RoadmapDataContext when data is available
  useEffect(() => {
    if (roadmapData.categories.length > 0) {
      // FilterContext will use RoadmapDataContext data through FilterProviderWithData
      // No need to manually sync as FilterContext can access RoadmapDataContext
    }
  }, [roadmapData.categories])

  useEffect(() => {
    if (roadmapData.tags.length > 0) {
      // FilterContext will use RoadmapDataContext data through FilterProviderWithData
    }
  }, [roadmapData.tags])

  return <>{children}</>
}

/**
 * FilterProviderWithData Component
 * Combines FilterProvider and RoadmapDataProvider
 * Provides both filter state and cached roadmap data to child components
 * 
 * Usage:
 * <FilterProviderWithData>
 *   <YourComponent />
 * </FilterProviderWithData>
 * 
 * YourComponent can use:
 * - useFilter() for filter state
 * - useRoadmapData() for cached roadmap/category/tag data
 */
export function FilterProviderWithData({
  children,
}: {
  children: ReactNode
}): React.ReactElement {
  return (
    <RoadmapDataProvider>
      <FilterProvider>
        <FilterProviderWithDataInner>{children}</FilterProviderWithDataInner>
      </FilterProvider>
    </RoadmapDataProvider>
  )
}


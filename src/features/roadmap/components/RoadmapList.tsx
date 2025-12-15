import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// 2. Third-party libraries
import { Card, Button, Row, Col, Empty, Tag, Space, Alert, Pagination, Skeleton } from 'antd'
import { FilterOutlined, ReloadOutlined, ClearOutlined } from '@ant-design/icons'

import type { Roadmap } from '../types'
import { useFilter, useRoadmapData } from '@/shared/contexts'
import { CategoryFilter, TagFilter, SearchFilter } from '@/shared/components'
import { CATEGORY_COLORS } from '../constants'
import { ROUTES } from '@/shared/constants'
import { normalizeImageUrl } from '@/shared/utils'

import './RoadmapList.css'

// Default roadmap image placeholder
const DEFAULT_ROADMAP_IMAGE = '/it-logo-design-concept-4_392149-5.avif'

/**
 * RoadmapList Component
 * Displays list of roadmaps with search and filter functionality
 */
function RoadmapList(): React.ReactElement {
  const navigate = useNavigate()
  
  // Use FilterContext for shared filter state (lifting state up)
  const {
    filterState,
    setSearchText,
    setSelectedCategory,
    setSelectedTags,
    clearFilters,
  } = useFilter()

  // Use RoadmapDataContext for cached roadmap, category, and tag data
  const {
    roadmaps,
    loadingRoadmaps,
    roadmapsError,
    loadRoadmaps,
    categories,
    loadingCategories,
    tags: availableTags,
    loadingTags,
  } = useRoadmapData()

  const { searchText, selectedCategory, selectedTags } = filterState

  const [currentPage, setCurrentPage] = useState<number>(1)
  const pageSize = 9

  // Use loading and error from RoadmapDataContext
  const loading = loadingRoadmaps
  const error = roadmapsError

  // Category colors mapping - fallback to default colors if not found
  const categoryColors: Record<string, string> = {
    Frontend: '#1890ff',
    Backend: '#52c41a',
    Fullstack: '#722ed1',
    DevOps: '#fa8c16',
    Mobile: '#eb2f96',
    'Mobile App': '#eb2f96',
    'Cyber Security': '#ff4d4f',
    'Data Science': '#722ed1',
    ...CATEGORY_COLORS,
  }

  // Tag colors mapping for skill tags
  const skillTagColors: Record<string, string> = {
    // Frontend
    React: '#61dafb',
    Angular: '#dd0031',
    'Vue.js': '#42b883',
    JavaScript: '#f7df1e',
    TypeScript: '#3178c6',
    'UI/UX': '#ff6b6b',
    Vuex: '#42b883',
    RxJS: '#b7178c',
    
    // Backend
    Python: '#3776ab',
    Django: '#092e20',
    Flask: '#000000',
    'Node.js': '#339933',
    Express: '#000000',
    Java: '#007396',
    Spring: '#6db33f',
    Maven: '#c71a36',
    
    // Database
    MongoDB: '#47a248',
    
    // DevOps
    Docker: '#2496ed',
    Kubernetes: '#326ce5',
    AWS: '#ff9900',
    EC2: '#ff9900',
    S3: '#569a31',
    Containers: '#2496ed',
    'CI/CD': '#fc6d26',
    Helm: '#0f1689',
    YAML: '#cb171e',
  }

  // Load roadmaps, categories và tags khi component mount
  useEffect(() => {
    loadRoadmaps()
    // Categories and tags are loaded by FilterProviderWithData or RoadmapDataProvider
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Chỉ chạy một lần khi mount

  // Filter roadmaps client-side với searchText, category và tags
  // Tags: Logic OR - roadmap chỉ cần có 1 trong các tags đã chọn là sẽ hiển thị
  const filteredRoadmaps = useMemo(() => {
    let filtered = roadmaps

    // Filter theo searchText (tìm trong name, category name, và tags)
    if (searchText.trim()) {
      const keyword = searchText.trim().toLowerCase()
      filtered = filtered.filter((roadmap) => {
        const nameMatch = roadmap.name.toLowerCase().includes(keyword)
        const categoryMatch = roadmap.category?.name?.toLowerCase().includes(keyword)
        const tagMatch = roadmap.tags?.some((tag) => 
          tag.name.toLowerCase().includes(keyword)
        )
        return nameMatch || categoryMatch || tagMatch
      })
    }

    // Filter theo category
    if (selectedCategory !== 'All') {
      if (typeof selectedCategory === 'number') {
        filtered = filtered.filter((roadmap) => roadmap.category?.id === selectedCategory)
      } else {
        filtered = filtered.filter((roadmap) => 
          roadmap.category?.name?.toLowerCase() === selectedCategory.toString().toLowerCase()
        )
      }
    }

    // Filter theo tags với logic OR
    if (selectedTags.length > 0) {
      filtered = filtered.filter((roadmap) => {
        // Roadmap chỉ cần có 1 trong các tags đã chọn là được
        return selectedTags.some((selectedTag) => {
          return roadmap.tags?.some((roadmapTag) => roadmapTag.name === selectedTag)
        })
      })
    }

    return filtered
  }, [roadmaps, searchText, selectedCategory, selectedTags])

  // Paginate filtered roadmaps
  const paginatedRoadmaps = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    const endIndex = startIndex + pageSize
    return filteredRoadmaps.slice(startIndex, endIndex)
  }, [filteredRoadmaps, currentPage, pageSize])

  const totalFilteredRecords = filteredRoadmaps.length

  const handleSearch = (value: string): void => {
    setSearchText(value)
    setCurrentPage(1)
  }

  const handleSearchChange = (value: string): void => {
    setSearchText(value)
    if (currentPage !== 1) {
      setCurrentPage(1)
    }
  }

  const handleCategoryChange = (value: string | number): void => {
    setSelectedCategory(value)
    setCurrentPage(1)
  }

  const handleTagsChange = (tags: string[]): void => {
    setSelectedTags(tags)
    setCurrentPage(1)
  }

  const handleApplyFilters = (): void => {
    // Filters are already applied through context, just reset page
    setCurrentPage(1)
  }

  const handleRoadmapClick = (roadmapId: number): void => {
    // Navigate to roadmap view page (read-only mode)
    navigate(ROUTES.USER.ROADMAP_VIEW.replace(':id', roadmapId.toString()))
  }

  const handleRetry = (): void => {
    loadRoadmaps(true) // Force refresh
  }

  const handleClearFilters = (): void => {
    clearFilters()
    setCurrentPage(1)
  }

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return searchText.trim() !== '' || selectedCategory !== 'All' || selectedTags.length > 0
  }, [searchText, selectedCategory, selectedTags])

  // Render skeleton loading cards
  const renderSkeletonCards = (): React.ReactElement => {
    return (
      <Row gutter={[24, 24]}>
        {Array.from({ length: pageSize }).map((_, index) => (
          <Col key={`skeleton-${index}`} xs={24} sm={12} md={8} lg={8} xl={8}>
            <Card className="roadmap-card roadmap-card-skeleton">
              {/* Skeleton for cover image */}
              <div className="skeleton-cover">
                <Skeleton.Image 
                  active 
                  className="skeleton-avatar"
                />
                {/* Skeleton for category tag overlay */}
                <div className="skeleton-category-tag">
                  <Skeleton.Button active size="small" className="skeleton-category-tag-button" />
                </div>
              </div>
              {/* Skeleton for card content */}
              <div className="skeleton-card-content">
                <Skeleton
                  active
                  loading={true}
                  title={{
                    width: '70%',
                    className: 'skeleton-title'
                  }}
                  paragraph={{
                    rows: 2,
                    width: ['100%', '80%'],
                    className: 'skeleton-paragraph'
                  }}
                >
                  <div className="skeleton-tags">
                    <Skeleton.Button active size="small" className="skeleton-tag" />
                    <Skeleton.Button active size="small" className="skeleton-tag" />
                    <Skeleton.Button active size="small" className="skeleton-tag" />
                  </div>
                </Skeleton>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    )
  }

  const renderRoadmapCard = (roadmap: Roadmap): React.ReactElement => {
    const categoryName = roadmap.category?.name || 'Unknown'
    const categoryColor = categoryColors[categoryName] || '#8c8c8c'
    
    return (
      <Card
        key={roadmap.id}
        className="roadmap-card"
        hoverable
        onClick={() => handleRoadmapClick(roadmap.id)}
        variant="outlined"
        cover={
            <div className="roadmap-card-visual">
              <img
              src={roadmap.avatar_url ? normalizeImageUrl(roadmap.avatar_url) : DEFAULT_ROADMAP_IMAGE}
                alt={roadmap.name}
                className="roadmap-card-image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                // Fallback to default image if custom image fails to load
                if (target.src !== DEFAULT_ROADMAP_IMAGE) {
                  target.src = DEFAULT_ROADMAP_IMAGE
                }
                }}
              />
              <div className="roadmap-card-overlay">
                <Tag
                  className="roadmap-category-tag"
                  style={{ '--category-color': categoryColor } as React.CSSProperties}
                >
                  {categoryName}
                </Tag>
              </div>
            </div>
        }
      >
        <div className="roadmap-card-content">
          <div className="roadmap-card-footer">
            <div className="roadmap-card-title">{roadmap.name}</div>
            {roadmap.description && (
              <div className="roadmap-card-description">{roadmap.description}</div>
            )}
            {roadmap.tags && roadmap.tags.length > 0 && (
              <div className="roadmap-card-skill-tags">
                <Space size={[6, 6]} wrap>
                  {roadmap.tags.map((tag) => {
                    const tagColor = skillTagColors[tag.name] || '#8c8c8c'
                    return (
                      <span 
                        key={tag.id} 
                        className="roadmap-skill-tag"
                        style={{ '--skill-tag-color': tagColor } as React.CSSProperties}
                      >
                        {tag.name}
                      </span>
                    )
                  })}
                </Space>
              </div>
            )}
          </div>
        </div>
      </Card>
    )
  }

  return (
    <div className="roadmap-list-container">
      {/* Filter Section - Using shared filter components */}
      <div className="roadmap-list-filters">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6} lg={5} xl={4}>
            <CategoryFilter
              categories={categories}
              value={selectedCategory}
              onChange={handleCategoryChange}
              loading={loadingCategories || loading}
              disabled={loading}
            />
          </Col>
          <Col xs={24} sm={8} md={6} lg={5} xl={4}>
            <TagFilter
              tags={availableTags}
              selectedTags={selectedTags}
              onTagsChange={handleTagsChange}
              loading={loadingTags || loading}
              disabled={loading}
              tagColors={skillTagColors}
            />
          </Col>
          <Col xs={24} sm={24} md={8} lg={10} xl={12}>
            <SearchFilter
                value={searchText}
                onChange={handleSearchChange}
              onSearch={handleSearch}
              loading={loading}
                disabled={loading}
              placeholder="Search roadmaps..."
            />
          </Col>
          <Col xs={24} sm={24} md={4} lg={4} xl={4}>
            <Button
              type="primary"
              className="filter-button"
              size="large"
              block
              icon={<FilterOutlined />}
              onClick={handleApplyFilters}
              disabled={loading}
            >
              Filter
            </Button>
          </Col>
        </Row>
      </div>

      <div className="roadmap-list-content">
        {loading ? (
          <div>
            {renderSkeletonCards()}
          </div>
        ) : error ? (
          <div className="roadmap-list-error-container">
            <Alert
              message="Error loading roadmaps"
              description={error}
              type="error"
              showIcon
              className="roadmap-list-error"
              action={
                <Button
                  size="small"
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={handleRetry}
                  loading={loading}
                >
                  Retry
                </Button>
              }
            />
          </div>
        ) : filteredRoadmaps.length > 0 ? (
          <Row gutter={[24, 24]}>
            {paginatedRoadmaps.map((roadmap) => (
              <Col key={roadmap.id} xs={24} sm={12} md={8} lg={8} xl={8}>
                {renderRoadmapCard(roadmap)}
              </Col>
            ))}
          </Row>
        ) : (
          <div className="roadmap-list-empty-container">
            <Empty
              description={
                hasActiveFilters
                  ? 'No roadmaps match your filters'
                  : 'No roadmaps available'
              }
              className="roadmap-list-empty"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              {hasActiveFilters ? (
                <Button
                  type="primary"
                  icon={<ClearOutlined />}
                  onClick={handleClearFilters}
                >
                  Clear Filters
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={handleRetry}
                >
                  Refresh
                </Button>
              )}
            </Empty>
          </div>
        )}
      </div>

      {!loading && !error && totalFilteredRecords > 0 && (
        <div className="roadmap-list-pagination">
          <Pagination
            current={currentPage}
            total={totalFilteredRecords}
            pageSize={pageSize}
            showQuickJumper
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} roadmaps`}
            onChange={(page) => {
              setCurrentPage(page)
            }}
            disabled={loading}
          />
        </div>
      )}
    </div>
  )
}

export default RoadmapList


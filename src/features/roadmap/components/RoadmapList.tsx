import { useState, useMemo, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

// 2. Third-party libraries
import { Card, Input, Select, Button, Row, Col, Empty, Tag, Space, Dropdown, Alert, Pagination, Skeleton } from 'antd'
import { SearchOutlined, FilterOutlined, AppstoreOutlined, TagsOutlined, ReloadOutlined, ClearOutlined } from '@ant-design/icons'

import type { Roadmap, Category } from '../types'
import { getRoadmaps, getCategories } from '../services'
import { getTags } from '@/features/tag/services'
import type { Tag as TagType } from '@/features/tag/types'
import { useFormError } from '@/shared/hooks'
import { CATEGORY_COLORS } from '../constants'
import { ROUTES } from '@/shared/constants'
import { normalizeImageUrl } from '@/shared/utils'

import './RoadmapList.css'

const { Option } = Select

/**
 * RoadmapList Component
 * Displays list of roadmaps with search and filter functionality
 */
function RoadmapList(): React.ReactElement {
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | number>('All')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [tagDropdownOpen, setTagDropdownOpen] = useState<boolean>(false)
  const [tempSelectedCategory, setTempSelectedCategory] = useState<string | number>('All')
  const [tempSelectedTags, setTempSelectedTags] = useState<string[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const pageSize = 9
  const { handleError } = useFormError()

  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [availableTags, setAvailableTags] = useState<TagType[]>([])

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

  // Load roadmaps from API service (chỉ load một lần, filter sẽ làm client-side)
  const loadRoadmaps = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Load tất cả roadmaps, không filter ở đây
      // Filter sẽ được thực hiện client-side
      const response = await getRoadmaps()
      if (response.success && response.data) {
        console.log(`[RoadmapList] Loaded ${response.data.length} roadmaps from API`)
        setRoadmaps(response.data)
      } else {
        const errorMessage = response.error?.status === 401 
          ? 'Please log in to view roadmaps' 
          : response.error?.message || 'Failed to load roadmaps'
        setError(errorMessage)
      }
    } catch (err: any) {
      console.error('Error loading roadmaps:', err)
      const errorMessage = err?.status === 401 || err?.response?.status === 401
        ? 'Please log in to view roadmaps'
        : err?.message || 'Failed to load roadmaps'
      handleError(err, errorMessage)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [handleError])

  // Load categories from API
  const loadCategories = useCallback(async () => {
    try {
      const categoriesData = await getCategories()
      setCategories(categoriesData)
    } catch (err) {
      console.error('Error loading categories:', err)
    }
  }, [])

  // Load tags from API
  const loadTags = useCallback(async () => {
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
    }
  }, [])

  // Load roadmaps, categories và tags khi component mount
  useEffect(() => {
    loadRoadmaps()
    loadCategories()
    loadTags()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Chỉ chạy một lần khi mount

  
  // Get all tags from API (use tag names for display)
  const allTags = useMemo(() => {
    return availableTags.map(tag => tag.name).sort()
  }, [availableTags])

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

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchText(e.target.value)
    if (currentPage !== 1) {
      setCurrentPage(1)
    }
  }

  const handleCategoryChange = (value: string): void => {
    if (!value || value === 'All') {
      setTempSelectedCategory('All')
      setSelectedCategory('All')
      return
    }
    // Find category by name and use its ID
    const category = categories.find(cat => cat.name === value)
    if (category) {
      setTempSelectedCategory(category.id)
    } else {
      setTempSelectedCategory('All')
    }
  }

  const handleTagToggle = (tag: string): void => {
    setTempSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag)
      }
      return [...prev, tag]
    })
  }

  const handleClearAllTags = (): void => {
    setTempSelectedTags([])
    setSelectedTags([])
  }

  const handleTagDropdownOpenChange = (open: boolean): void => {
    setTagDropdownOpen(open)
  }

  const handleApplyFilters = (): void => {
    setSelectedCategory(tempSelectedCategory)
    setSelectedTags(tempSelectedTags)
    setCurrentPage(1)
    setTagDropdownOpen(false)
  }

  // Sync temp states with selected states when selected states change
  useEffect(() => {
    setTempSelectedCategory(selectedCategory)
    setTempSelectedTags(selectedTags)
  }, [selectedCategory, selectedTags])

  const handleRoadmapClick = (roadmapId: number): void => {
    // Navigate to roadmap view page (read-only mode)
    navigate(ROUTES.USER.ROADMAP_VIEW.replace(':id', roadmapId.toString()))
  }

  const handleRetry = (): void => {
    loadRoadmaps()
  }

  const handleClearFilters = (): void => {
    setSearchText('')
    setSelectedCategory('All')
    setSelectedTags([])
    setTempSelectedCategory('All')
    setTempSelectedTags([])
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
          roadmap.avatar_url ? (
            <div className="roadmap-card-visual">
              <img
                src={normalizeImageUrl(roadmap.avatar_url)}
                alt={roadmap.name}
                className="roadmap-card-image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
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
          ) : undefined
        }
      >
        <div className="roadmap-card-content">
          {!roadmap.avatar_url && (
            <div className="roadmap-card-category-top">
              <Tag
                className="roadmap-category-tag"
                style={{ '--category-color': categoryColor } as React.CSSProperties}
              >
                {categoryName}
              </Tag>
            </div>
          )}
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
      {/* Filter Section */}
      <div className="roadmap-list-filters">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={8} md={6} lg={5} xl={4}>
            <Select
              placeholder="Category"
              className="filter-select"
              value={tempSelectedCategory === 'All' ? undefined : categories.find(cat => cat.id === tempSelectedCategory)?.name}
              onChange={handleCategoryChange}
              suffixIcon={<AppstoreOutlined />}
              size="large"
              allowClear
              disabled={loading}
              onClear={() => {
                setTempSelectedCategory('All')
                setSelectedCategory('All')
              }}
              loading={categories.length === 0}
            >
              {categories.map((cat) => (
                <Option key={cat.id} value={cat.name}>
                  {cat.name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={8} md={6} lg={5} xl={4}>
            <Dropdown
              open={tagDropdownOpen}
              onOpenChange={handleTagDropdownOpenChange}
              trigger={['click']}
              placement="bottomLeft"
              overlayClassName="tags-dropdown"
              disabled={loading}
              popupRender={() => (
                <div className="tags-dropdown-content">
                  <div className="tags-dropdown-header">
                    <span className="tags-dropdown-title">Select Tags</span>
                    {tempSelectedTags.length > 0 && (
                      <Button
                        type="link"
                        size="small"
                        onClick={handleClearAllTags}
                        className="tags-clear-all"
                      >
                        Clear all
                      </Button>
                    )}
                  </div>
                  <div className="tags-section">
                    <Space size={[8, 8]} wrap className="tags-container">
                      {allTags.map((tag) => {
                        const isSelected = tempSelectedTags.includes(tag)
                        const tagColor = skillTagColors[tag] || '#8c8c8c'
                        return (
                          <Tag
                            key={tag}
                            className={`tag-item ${isSelected ? 'tag-item-selected' : ''}`}
                            onClick={() => handleTagToggle(tag)}
                            style={{ 
                              cursor: 'pointer', 
                              margin: 0,
                              '--tag-color': tagColor
                            } as React.CSSProperties}
                          >
                            {tag}
                          </Tag>
                        )
                      })}
                    </Space>
                  </div>
                  {tempSelectedTags.length > 0 && (
                    <div className="tags-selected-info">
                      <span>{tempSelectedTags.length} tag{tempSelectedTags.length > 1 ? 's' : ''} selected</span>
                    </div>
                  )}
                </div>
              )}
            >
              <div className="tags-dropdown-trigger">
                <div className="tags-select-display">
                  <span className="tags-placeholder">
                    Tags
                  </span>
                  <TagsOutlined className="tags-suffix-icon" />
                </div>
              </div>
            </Dropdown>
          </Col>
          <Col xs={24} sm={24} md={8} lg={10} xl={12}>
            <Space.Compact className="filter-search-compact">
              <Input
                placeholder="Search roadmaps..."
                allowClear
                size="large"
                value={searchText}
                onChange={handleSearchChange}
                onPressEnter={(e) => handleSearch((e.target as HTMLInputElement).value)}
                onClear={() => {
                  setSearchText('')
                  setCurrentPage(1)
                }}
                className="filter-search"
                disabled={loading}
              />
              <Button
                type="primary"
                size="large"
                icon={<SearchOutlined />}
                onClick={() => handleSearch(searchText)}
                disabled={loading}
              >
                Search
              </Button>
            </Space.Compact>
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


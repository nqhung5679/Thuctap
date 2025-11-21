import { useState, useMemo, useEffect } from 'react'

import { Input, Select, Button, Row, Col, Empty, Dropdown } from 'antd'
import { SearchOutlined, FilterOutlined, AppstoreOutlined, TagsOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons'

import type { Roadmap } from '../types'
import RoadmapCard from './RoadmapCard'
import { RoadmapTagFilter } from './RoadmapTagFilter'
import { CATEGORIES } from '../constants'
import { MOCK_ROADMAPS } from '../data/mockRoadmaps'
import { useDebounce } from '@/shared'

import './RoadmapList.css'

const { Search } = Input
const { Option } = Select

const PAGE_SIZE = 9

function RoadmapList(): React.ReactElement {
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [tagDropdownOpen, setTagDropdownOpen] = useState<boolean>(false)
  const [currentPage, setCurrentPage] = useState<number>(1)

  const [roadmaps] = useState<Roadmap[]>(MOCK_ROADMAPS)

  const debouncedSearchText = useDebounce(searchText, 300)
  
  const allTags = useMemo(() => {
    const tags = new Set<string>()
    roadmaps.forEach((roadmap) => {
      roadmap.skillTags?.forEach((tag) => tags.add(tag))
    })
    return Array.from(tags).sort()
  }, [roadmaps])

  const filteredRoadmaps = useMemo(() => {
    return roadmaps.filter((roadmap) => {
      const matchesCategory = selectedCategory === 'All' || roadmap.category === selectedCategory
      const matchesSearch =
        debouncedSearchText.trim() === '' ||
        roadmap.title.toLowerCase().includes(debouncedSearchText.toLowerCase()) ||
        roadmap.description?.toLowerCase().includes(debouncedSearchText.toLowerCase())
      
      const matchesTags = selectedTags.length === 0 || selectedTags.every((tag) => {
        return roadmap.skillTags?.includes(tag)
      })
      
      return matchesCategory && matchesSearch && matchesTags
    })
  }, [roadmaps, selectedCategory, debouncedSearchText, selectedTags])

  useEffect(() => {
    setCurrentPage(1)
  }, [selectedCategory, debouncedSearchText, selectedTags])

  const totalPages = Math.ceil(filteredRoadmaps.length / PAGE_SIZE) || 1
  const visibleRoadmaps = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE
    return filteredRoadmaps.slice(startIndex, startIndex + PAGE_SIZE)
  }, [filteredRoadmaps, currentPage])

  const canGoPrev = currentPage > 1
  const canGoNext = currentPage < totalPages

  const paginationItems = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const pages: Array<number | 'ellipsis'> = [1]
    const left = Math.max(2, currentPage - 1)
    const right = Math.min(totalPages - 1, currentPage + 1)

    if (left > 2) {
      pages.push('ellipsis')
    }

    for (let page = left; page <= right; page += 1) {
      pages.push(page)
    }

    if (right < totalPages - 1) {
      pages.push('ellipsis')
    }

    pages.push(totalPages)
    return pages
  }, [totalPages, currentPage])

  const handleSearch = (value: string): void => {
    setSearchText(value)
  }

  const handleCategoryChange = (value: string): void => {
    setSelectedCategory(value || 'All')
  }

  const handleTagToggle = (tag: string): void => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag)
      }
      return [...prev, tag]
    })
  }

  const handleClearAllTags = (): void => {
    setSelectedTags([])
  }

  const handleTagDropdownOpenChange = (open: boolean): void => {
    setTagDropdownOpen(open)
  }

  const handleRoadmapClick = (roadmapId: string): void => {
    console.log('Navigate to roadmap:', roadmapId)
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
              value={selectedCategory === 'All' ? undefined : selectedCategory}
              onChange={handleCategoryChange}
              suffixIcon={<AppstoreOutlined />}
              size="large"
              allowClear
              onClear={() => handleCategoryChange('All')}
            >
              {CATEGORIES.filter((cat) => cat !== 'All').map((cat) => (
                <Option key={cat} value={cat}>
                  {cat}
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
              dropdownRender={() => (
                <RoadmapTagFilter
                  allTags={allTags}
                  selectedTags={selectedTags}
                  onToggle={handleTagToggle}
                  onClear={handleClearAllTags}
                />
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
            <Search
              placeholder="Search roadmaps..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={handleSearch}
              className="filter-search"
            />
          </Col>
          <Col xs={24} sm={24} md={4} lg={4} xl={4}>
            <Button
              type="primary"
              className="filter-button"
              size="large"
              block
              icon={<FilterOutlined />}
              onClick={handleClearAllTags}
              disabled={selectedTags.length === 0}
            >
              Clear
            </Button>
          </Col>
        </Row>
      </div>

      {/* Roadmap Grid */}
      <div className="roadmap-list-content">
        {filteredRoadmaps.length > 0 ? (
          <Row gutter={[24, 24]}>
            {visibleRoadmaps.map((roadmap) => (
              <Col key={roadmap.id} xs={24} sm={12} md={8} lg={8} xl={8}>
                <RoadmapCard roadmap={roadmap} onClick={handleRoadmapClick} />
              </Col>
            ))}
          </Row>
        ) : (
          <Empty
            description="No roadmaps found"
            style={{ marginTop: '60px' }}
          />
        )}
      </div>
      {filteredRoadmaps.length > 0 && (
        <div className="roadmap-pagination">
          <Button
            size="large"
            className="roadmap-pagination-nav"
            disabled={!canGoPrev}
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          >
            <LeftOutlined />
            <span>Previous</span>
          </Button>
          <div className="roadmap-pagination-pages">
            {paginationItems.map((item, index) => {
              if (item === 'ellipsis') {
                return (
                  <span key={`ellipsis-${index}`} className="roadmap-pagination-ellipsis">
                    ...
                  </span>
                )
              }

              const pageNumber = item
              const isActive = pageNumber === currentPage

              return (
                <Button
                  key={pageNumber}
                  size="large"
                  className={`roadmap-pagination-page${isActive ? ' roadmap-pagination-page-active' : ''}`}
                  type={isActive ? 'primary' : 'default'}
                  onClick={() => setCurrentPage(pageNumber)}
                >
                  {pageNumber}
                </Button>
              )
            })}
          </div>
          <Button
            size="large"
            className="roadmap-pagination-nav"
            disabled={!canGoNext}
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          >
            <span>Next</span>
            <RightOutlined />
          </Button>
        </div>
      )}
    </div>
  )
}

export default RoadmapList


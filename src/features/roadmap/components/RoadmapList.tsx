// 1. React imports
import { useState, useEffect, useMemo } from 'react'

// 2. Third-party libraries
import { Card, Input, Select, Button, Row, Col, Empty, Tag, Space, Dropdown } from 'antd'
import { SearchOutlined, FilterOutlined, CloseOutlined, AppstoreOutlined, TagsOutlined } from '@ant-design/icons'

// 3. Internal imports
import type { Roadmap } from '../types'

// 4. Styles
import './RoadmapList.css'

const { Search } = Input
const { Option } = Select

/**
 * RoadmapList Component
 * Trang danh sách các roadmap với search và filter
 */
function RoadmapList(): React.ReactElement {
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [tagDropdownOpen, setTagDropdownOpen] = useState<boolean>(false)
  const [tempSelectedCategory, setTempSelectedCategory] = useState<string>('All')
  const [tempSelectedTags, setTempSelectedTags] = useState<string[]>([])

  // Category colors mapping
  const categoryColors: Record<string, string> = {
    Frontend: '#1890ff',
    Backend: '#52c41a',
    Fullstack: '#722ed1',
    DevOps: '#fa8c16',
    Mobile: '#eb2f96',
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

  // Mock data - sẽ được thay thế bằng API call
  useEffect(() => {
    const mockRoadmaps: Roadmap[] = [
      {
        id: '1',
        title: 'JavaScript Fundamentals',
        category: 'Frontend',
        icon: 'react',
        progress: 45,
        totalItems: 20,
        completedItems: 9,
        color: '#f59e0b',
        thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['React', 'JavaScript', 'UI/UX'],
      },
      {
        id: '2',
        title: 'Python Programming',
        category: 'Backend',
        icon: 'python',
        progress: 30,
        totalItems: 15,
        completedItems: 4,
        color: '#3b82f6',
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['Python', 'Django', 'Flask'],
      },
      {
        id: '3',
        title: 'Node.js Development',
        category: 'Backend',
        icon: 'node',
        progress: 60,
        totalItems: 25,
        completedItems: 15,
        color: '#10b981',
        thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['Node.js', 'Express', 'MongoDB'],
      },
      {
        id: '4',
        title: 'Vue.js Framework',
        category: 'Frontend',
        icon: 'vue',
        progress: 20,
        totalItems: 18,
        completedItems: 3,
        color: '#8b5cf6',
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['Vue.js', 'Vuex', 'TypeScript'],
      },
      {
        id: '5',
        title: 'Angular Framework',
        category: 'Frontend',
        icon: 'angular',
        progress: 80,
        totalItems: 22,
        completedItems: 17,
        color: '#ef4444',
        thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['Angular', 'RxJS', 'TypeScript'],
      },
      {
        id: '6',
        title: 'Java Programming',
        category: 'Backend',
        icon: 'java',
        progress: 15,
        totalItems: 16,
        completedItems: 2,
        color: '#f97316',
        thumbnail: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['Java', 'Spring', 'Maven'],
      },
      {
        id: '7',
        title: 'Docker & Containers',
        category: 'DevOps',
        icon: 'docker',
        progress: 55,
        totalItems: 19,
        completedItems: 10,
        color: '#0ea5e9',
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['Docker', 'Containers', 'CI/CD'],
      },
      {
        id: '8',
        title: 'Kubernetes',
        category: 'DevOps',
        icon: 'kubernetes',
        progress: 90,
        totalItems: 21,
        completedItems: 19,
        color: '#6366f1',
        thumbnail: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['Kubernetes', 'Helm', 'YAML'],
      },
      {
        id: '9',
        title: 'AWS Cloud',
        category: 'DevOps',
        icon: 'aws',
        progress: 40,
        totalItems: 17,
        completedItems: 6,
        color: '#f59e0b',
        thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=200&fit=crop',
        tags: [],
        skillTags: ['AWS', 'EC2', 'S3'],
      },
    ]
    setRoadmaps(mockRoadmaps)
  }, [])

  const categories = ['All', 'Frontend', 'Backend', 'Fullstack', 'DevOps', 'Mobile']
  
  // Get all unique tags from roadmaps (only skill tags)
  const allTags = useMemo(() => {
    const tags = new Set<string>()
    roadmaps.forEach((roadmap) => {
      roadmap.skillTags?.forEach((tag) => tags.add(tag))
    })
    return Array.from(tags).sort()
  }, [roadmaps])

  // Filter roadmaps
  const filteredRoadmaps = useMemo(() => {
    return roadmaps.filter((roadmap) => {
      const matchesCategory = selectedCategory === 'All' || roadmap.category === selectedCategory
      const matchesSearch =
        searchText.trim() === '' ||
        roadmap.title.toLowerCase().includes(searchText.toLowerCase()) ||
        roadmap.description?.toLowerCase().includes(searchText.toLowerCase())
      
      // Filter by selected tags - check if roadmap has any of the selected skill tags
      const matchesTags = selectedTags.length === 0 || selectedTags.some((tag) => {
        return roadmap.skillTags?.includes(tag)
      })
      
      return matchesCategory && matchesSearch && matchesTags
    })
  }, [roadmaps, selectedCategory, searchText, selectedTags])

  const handleSearch = (value: string): void => {
    setSearchText(value)
  }

  const handleCategoryChange = (value: string): void => {
    setTempSelectedCategory(value)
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
  }

  const handleTagDropdownOpenChange = (open: boolean): void => {
    setTagDropdownOpen(open)
  }

  const handleApplyFilters = (): void => {
    setSelectedCategory(tempSelectedCategory)
    setSelectedTags(tempSelectedTags)
    setTagDropdownOpen(false)
  }

  const handleResetFilters = (): void => {
    setTempSelectedCategory(selectedCategory)
    setTempSelectedTags(selectedTags)
  }

  // Initialize temp states when component mounts
  useEffect(() => {
    setTempSelectedCategory(selectedCategory)
    setTempSelectedTags(selectedTags)
  }, [])

  const handleRoadmapClick = (roadmapId: string): void => {
    // TODO: Navigate to roadmap detail when implemented
    console.log('Navigate to roadmap:', roadmapId)
    // navigate(`${ROUTES.USER.ROADMAP_DETAIL}/${roadmapId}`)
  }

  const renderRoadmapCard = (roadmap: Roadmap): React.ReactElement => {
    const categoryColor = categoryColors[roadmap.category] || '#8c8c8c'
    
    return (
      <Card
        key={roadmap.id}
        className="roadmap-card"
        hoverable
        onClick={() => handleRoadmapClick(roadmap.id)}
        bordered
        cover={
          <div className="roadmap-card-visual">
            {roadmap.thumbnail ? (
              <img
                src={roadmap.thumbnail}
                alt={roadmap.title}
                className="roadmap-card-image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.classList.add('roadmap-card-image-error')
                  const placeholder = target.nextElementSibling as HTMLElement
                  if (placeholder) {
                    placeholder.classList.add('no-image-placeholder-visible')
                  }
                }}
              />
            ) : null}
            <div className={`no-image-placeholder ${!roadmap.thumbnail ? 'no-image-placeholder-visible' : ''}`}>
              <span className="no-image-text">no image</span>
            </div>
            <div className="roadmap-card-overlay">
              <Tag
                className="roadmap-category-tag"
                style={{ '--category-color': categoryColor } as React.CSSProperties}
              >
                {roadmap.category}
              </Tag>
            </div>
          </div>
        }
      >
        <div className="roadmap-card-content">
          <div className="roadmap-card-footer">
            <div className="roadmap-card-title">{roadmap.title}</div>
            {roadmap.skillTags && roadmap.skillTags.length > 0 && (
              <div className="roadmap-card-skill-tags">
                <Space size={[6, 6]} wrap>
                  {roadmap.skillTags.map((skillTag) => {
                    const tagColor = skillTagColors[skillTag] || '#8c8c8c'
                    return (
                      <span 
                        key={skillTag} 
                        className="roadmap-skill-tag"
                        style={{ '--skill-tag-color': tagColor } as React.CSSProperties}
                      >
                        {skillTag}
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
              value={tempSelectedCategory === 'All' ? undefined : tempSelectedCategory}
              onChange={handleCategoryChange}
              suffixIcon={<AppstoreOutlined />}
              size="large"
              allowClear
              onClear={() => handleCategoryChange('All')}
            >
              {categories.filter(cat => cat !== 'All').map((cat) => (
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
              onClick={handleApplyFilters}
            >
              Filter
            </Button>
          </Col>
        </Row>
      </div>

      {/* Roadmap Grid */}
      <div className="roadmap-list-content">
        {filteredRoadmaps.length > 0 ? (
          <Row gutter={[24, 24]}>
            {filteredRoadmaps.map((roadmap) => (
              <Col key={roadmap.id} xs={24} sm={12} md={8} lg={8} xl={8}>
                {renderRoadmapCard(roadmap)}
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
    </div>
  )
}

export default RoadmapList


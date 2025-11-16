// 1. React imports
import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

// 2. Third-party libraries
import { Card, Input, Select, Button, Row, Col, Empty } from 'antd'
import { SearchOutlined, FilterOutlined } from '@ant-design/icons'

// 3. Internal imports
import { ROUTES } from '@/shared/constants'
import type { Roadmap, RoadmapFilters } from '../types'

// 4. Styles
import './RoadmapList.css'

const { Search } = Input
const { Option } = Select

/**
 * RoadmapList Component
 * Trang danh sách các roadmap với search và filter
 */
function RoadmapList(): React.ReactElement {
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])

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
      },
    ]
    setRoadmaps(mockRoadmaps)
  }, [])

  const categories = ['All', 'Frontend', 'Backend', 'Fullstack', 'DevOps', 'Mobile']

  // Filter roadmaps
  const filteredRoadmaps = useMemo(() => {
    return roadmaps.filter((roadmap) => {
      const matchesCategory = selectedCategory === 'All' || roadmap.category === selectedCategory
      const matchesSearch =
        searchText.trim() === '' ||
        roadmap.title.toLowerCase().includes(searchText.toLowerCase()) ||
        roadmap.description?.toLowerCase().includes(searchText.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [roadmaps, selectedCategory, searchText])

  const handleSearch = (value: string): void => {
    setSearchText(value)
  }

  const handleCategoryChange = (value: string): void => {
    setSelectedCategory(value)
  }

  const handleFilter = (): void => {
    // Apply filters (already handled by useMemo)
    console.log('Applying filters...', { category: selectedCategory, search: searchText })
  }

  const handleRoadmapClick = (roadmapId: string): void => {
    // TODO: Navigate to roadmap detail when implemented
    console.log('Navigate to roadmap:', roadmapId)
    // navigate(`${ROUTES.USER.ROADMAP_DETAIL}/${roadmapId}`)
  }

  const renderRoadmapCard = (roadmap: Roadmap): React.ReactElement => {
    return (
      <Card
        key={roadmap.id}
        className="roadmap-card"
        hoverable
        onClick={() => handleRoadmapClick(roadmap.id)}
        bordered
      >
        <div className="roadmap-card-content">
          <div className="roadmap-card-visual">
            <div className="no-image-placeholder">
              <span className="no-image-text">no image</span>
            </div>
          </div>
          <div className="roadmap-card-footer">
            <div className="roadmap-card-title">{roadmap.title}</div>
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
              value={selectedCategory}
              onChange={handleCategoryChange}
              suffixIcon={<FilterOutlined />}
              size="large"
            >
              {categories.map((cat) => (
                <Option key={cat} value={cat}>
                  {cat}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={16} md={14} lg={15} xl={16}>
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
              onClick={handleFilter}
              className="filter-button"
              size="large"
              block
              icon={<FilterOutlined />}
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


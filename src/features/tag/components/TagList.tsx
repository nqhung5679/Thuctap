// 1. React imports
import { useState, useEffect, useCallback } from 'react'

// 2. Third-party libraries
import { Table, Button, Space, Tag as AntTag, Spin, Alert, Empty, Row, Col } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'

// 3. Internal imports
import type { Tag } from '../types'
import { getTags } from '../services'
import { useFormError } from '@/shared/hooks'
import { SearchFilter } from '@/shared/components'

// 4. Styles
import './TagList.css'

/**
 * TagList Component
 * Displays list of tags with search and pagination
 */
function TagList(): React.ReactElement {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [searchText, setSearchText] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalRecords, setTotalRecords] = useState<number>(0)
  const pageSize = 10
  const { handleError } = useFormError()

  // Load tags from API
  const loadTags = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const filters: any = {
        page: currentPage,
        per_page: pageSize,
      }
      if (searchText.trim()) {
        filters.keyword = searchText.trim()
      }

      const response = await getTags(filters)
      if (response.success && response.data) {
        setTags(response.data)
        if (response.meta?.pagination) {
          setTotalRecords(response.meta.pagination.total_records)
        } else {
          setTotalRecords(response.data.length)
        }
      } else {
        setError(response.error?.message || 'Failed to load tags')
      }
    } catch (err) {
      console.error('Error loading tags:', err)
      handleError(err, 'Failed to load tags')
      setError('Failed to load tags')
    } finally {
      setLoading(false)
    }
  }, [currentPage, searchText, pageSize, handleError])

  useEffect(() => {
    loadTags()
  }, [loadTags])

  const handleSearch = (value: string): void => {
    setSearchText(value)
    setCurrentPage(1)
  }

  const handleRefresh = (): void => {
    loadTags()
  }

  const columns: ColumnsType<Tag> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      sorter: (a, b) => a.id - b.id,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (text: string) => <AntTag color="blue">{text}</AntTag>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
  ]

  return (
    <div className="tag-list-container">
      <div className="tag-list-header">
        <h2>Tags</h2>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={16} md={12} lg={10} xl={8}>
            <SearchFilter
              value={searchText}
              onChange={(value) => {
                setSearchText(value)
                if (!value && currentPage !== 1) {
                  setCurrentPage(1)
                }
              }}
              onSearch={handleSearch}
              loading={loading}
              placeholder="Search tags..."
              showSearchButton={false}
            />
          </Col>
          <Col xs={24} sm={8} md={4} lg={4} xl={4}>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={loading}
              size="large"
              block
            >
              Refresh
            </Button>
          </Col>
        </Row>
      </div>

      <div className="tag-list-content">
        {loading && tags.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <Spin size="large" />
          </div>
        ) : error ? (
          <Alert
            message="Error loading tags"
            description={error}
            type="error"
            showIcon
            action={
              <Button size="small" onClick={handleRefresh}>
                Retry
              </Button>
            }
            style={{ marginTop: '20px' }}
          />
        ) : tags.length === 0 ? (
          <Empty
            description="No tags found"
            style={{ marginTop: '60px' }}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={tags}
            rowKey="id"
            loading={loading}
            pagination={{
              current: currentPage,
              total: totalRecords,
              pageSize: pageSize,
              showSizeChanger: false,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} tags`,
              onChange: (page) => {
                setCurrentPage(page)
              },
            }}
          />
        )}
      </div>
    </div>
  )
}

export default TagList


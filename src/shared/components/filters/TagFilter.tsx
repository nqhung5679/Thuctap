import { useState, useMemo } from 'react'
import { Button, Dropdown, Space, Tag } from 'antd'
import { TagsOutlined } from '@ant-design/icons'
import type { Tag as TagType } from '@/features/tag/types'

export interface TagFilterProps {
  tags: TagType[]
  selectedTags: string[]
  onTagsChange: (tags: string[]) => void
  loading?: boolean
  disabled?: boolean
  placeholder?: string
  tagColors?: Record<string, string>
}

/**
 * TagFilter Component
 * Reusable tag filter dropdown with multi-select
 */
export function TagFilter({
  tags,
  selectedTags,
  onTagsChange,
  loading = false,
  disabled = false,
  placeholder = 'Tags',
  tagColors = {},
}: TagFilterProps): React.ReactElement {
  const [tagDropdownOpen, setTagDropdownOpen] = useState<boolean>(false)
  const [tempSelectedTags, setTempSelectedTags] = useState<string[]>(selectedTags)

  // Sync temp state with selected state
  useMemo(() => {
    setTempSelectedTags(selectedTags)
  }, [selectedTags])

  const allTagNames = useMemo(() => {
    return tags.map((tag) => tag.name).sort()
  }, [tags])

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
    onTagsChange([])
  }

  const handleApplyFilters = (): void => {
    onTagsChange(tempSelectedTags)
    setTagDropdownOpen(false)
  }

  return (
    <Dropdown
      open={tagDropdownOpen}
      onOpenChange={setTagDropdownOpen}
      trigger={['click']}
      placement="bottomLeft"
      overlayClassName="tags-dropdown"
      disabled={disabled || loading}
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
              {allTagNames.map((tag) => {
                const isSelected = tempSelectedTags.includes(tag)
                const tagColor = tagColors[tag] || '#8c8c8c'
                return (
                  <Tag
                    key={tag}
                    className={`tag-item ${isSelected ? 'tag-item-selected' : ''}`}
                    onClick={() => handleTagToggle(tag)}
                    style={{
                      cursor: 'pointer',
                      margin: 0,
                      '--tag-color': tagColor,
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
              <span>
                {tempSelectedTags.length} tag{tempSelectedTags.length > 1 ? 's' : ''} selected
              </span>
            </div>
          )}
          <div className="tags-dropdown-footer">
            <Button
              type="primary"
              size="small"
              onClick={handleApplyFilters}
              disabled={disabled || loading}
              block
            >
              Apply
            </Button>
          </div>
        </div>
      )}
    >
      <div className="tags-dropdown-trigger">
        <div className="tags-select-display">
          <span className="tags-placeholder">{placeholder}</span>
          <TagsOutlined className="tags-suffix-icon" />
        </div>
      </div>
    </Dropdown>
  )
}


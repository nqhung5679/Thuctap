import { Button, Tag, Space } from 'antd'
import { getTagColor } from '../constants/tagColors'

interface RoadmapTagFilterProps {
  allTags: string[]
  selectedTags: string[]
  onToggle: (tag: string) => void
  onClear: () => void
}

export const RoadmapTagFilter = ({ 
  allTags, 
  selectedTags, 
  onToggle, 
  onClear 
}: RoadmapTagFilterProps) => {
  return (
    <div className="tags-dropdown-content">
      <div className="tags-dropdown-header">
        <span className="tags-dropdown-title">Select Tags</span>
        {selectedTags.length > 0 && (
          <Button
            type="link"
            size="small"
            onClick={onClear}
            className="tags-clear-all"
          >
            Clear all
          </Button>
        )}
      </div>
      <div className="tags-section">
        <Space size={[8, 8]} wrap className="tags-container">
          {allTags.map((tag) => {
            const isSelected = selectedTags.includes(tag)
            const tagColor = getTagColor(tag)
            return (
              <Tag
                key={tag}
                className={`tag-item ${isSelected ? 'tag-item-selected' : ''}`}
                onClick={() => onToggle(tag)}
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
      {selectedTags.length > 0 && (
        <div className="tags-selected-info">
          <span>{selectedTags.length} tag{selectedTags.length > 1 ? 's' : ''} selected</span>
        </div>
      )}
    </div>
  )
}

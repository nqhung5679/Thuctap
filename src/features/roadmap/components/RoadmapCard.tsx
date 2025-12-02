import { memo, useEffect, useState } from 'react'
import { Card, Tag, Space } from 'antd'
import type { Roadmap } from '../types'
import { CATEGORY_COLORS } from '../constants'
import { ensureSkillColorStyles } from '../constants/tagColors'

interface RoadmapCardProps {
  roadmap: Roadmap
  onClick: (roadmapId: string) => void
}

const RoadmapCard = memo(({ roadmap, onClick }: RoadmapCardProps) => {
  const categoryColor = CATEGORY_COLORS[roadmap.category.name] || '#8c8c8c'
  const [hasImageError, setHasImageError] = useState(false)

  useEffect(() => {
    ensureSkillColorStyles()
  }, [])
  
  return (
    <Card
      className="roadmap-card"
      hoverable
      onClick={() => onClick(String(roadmap.id))}
      bordered
      cover={
        <div className="roadmap-card-visual">
          {!hasImageError && roadmap.avatarUrl ? (
            <img
              src={roadmap.avatarUrl}
              alt={roadmap.name}
              className="roadmap-card-image"
              onError={() => setHasImageError(true)}
            />
          ) : (
            <div className="no-image-placeholder no-image-placeholder-visible">
              <span className="no-image-text">no image</span>
            </div>
          )}
          <div className="roadmap-card-overlay">
            <Tag
              className="roadmap-category-tag"
              style={{ '--category-color': categoryColor } as React.CSSProperties}
            >
              {roadmap.category.name}
            </Tag>
          </div>
        </div>
      }
    >
      <div className="roadmap-card-content">
        <div className="roadmap-card-footer">
          <div className="roadmap-card-title">{roadmap.name}</div>
          {roadmap.tags && roadmap.tags.length > 0 && (
            <div className="roadmap-card-skill-tags">
              <Space size={[6, 6]} wrap>
                {roadmap.tags.map((tag) => (
                  <span 
                    key={tag.id} 
                    className="roadmap-skill-tag"
                    data-skill-tag={tag.name}
                  >
                    {tag.name}
                  </span>
                ))}
              </Space>
            </div>
          )}
        </div>
      </div>
    </Card>
  )
})

RoadmapCard.displayName = 'RoadmapCard'

export default RoadmapCard

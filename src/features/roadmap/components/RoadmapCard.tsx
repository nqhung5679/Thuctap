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
  const categoryColor = CATEGORY_COLORS[roadmap.category] || '#8c8c8c'
  const [hasImageError, setHasImageError] = useState(false)

  useEffect(() => {
    ensureSkillColorStyles()
  }, [])
  
  return (
    <Card
      className="roadmap-card"
      hoverable
      onClick={() => onClick(roadmap.id)}
      bordered
      cover={
        <div className="roadmap-card-visual">
          {!hasImageError && roadmap.thumbnail ? (
            <img
              src={roadmap.thumbnail}
              alt={roadmap.title}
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
                {roadmap.skillTags.map((skillTag) => (
                  <span 
                    key={skillTag} 
                    className="roadmap-skill-tag"
                    data-skill-tag={skillTag}
                  >
                    {skillTag}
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

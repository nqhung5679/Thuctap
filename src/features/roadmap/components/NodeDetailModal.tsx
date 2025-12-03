import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import './NodeDetailModal.css'

interface NodeDetailModalProps {
  node: RoadmapFlowNodeData | null
  onClose: () => void
}

export function NodeDetailModal({
  node,
  onClose,
}: NodeDetailModalProps): React.ReactElement | null {
  if (!node) return null

  const iconName = node.rawDataJson?.icon as string | undefined
  const IconComponent = getIconComponent(iconName)
  const hasDescription = Boolean(node.description)

  return (
    <div className="node-detail-modal-overlay" onClick={onClose}>
      <div
        className="node-detail-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="node-detail-modal-header">
          <div className="node-detail-modal-title-section">
            {IconComponent && (
              <div className="node-detail-modal-icon">
                <IconComponent />
              </div>
            )}
            <h2 className="node-detail-modal-title">{node.name || node.label}</h2>
          </div>
          <button className="node-detail-modal-close" onClick={onClose}>
            {ROADMAP_MESSAGES.CLOSE_BUTTON}
          </button>
        </div>

        <div className="node-detail-modal-content">
          {hasDescription && (
            <div className="node-detail-modal-description">
              {node.description}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


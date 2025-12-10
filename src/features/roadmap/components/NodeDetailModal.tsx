import { useState, useEffect } from 'react'
import type React from 'react'
import type { Node } from '@xyflow/react'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import type { AssessmentInfo } from '../types'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import { getAssessmentOverview } from '../services/assessmentService'
import { AssessmentOverviewModal } from './AssessmentOverviewModal'
import './NodeDetailModal.css'

interface NodeDetailModalProps {
  node: Node<RoadmapFlowNodeData> | null
  onClose: () => void
}

export function NodeDetailModal({
  node,
  onClose,
}: NodeDetailModalProps): React.ReactElement | null {
  // All hooks must be called before any early returns
  const [showPreAssessment, setShowPreAssessment] = useState(false)
  const [assessment, setAssessment] = useState<AssessmentInfo | null>(null)
  const [loadingAssessment, setLoadingAssessment] = useState(false)

  // Load assessment overview when opening pre-assessment modal
  useEffect(() => {
    if (!node) return // Early return inside useEffect is OK
    
    if (showPreAssessment && !assessment && !loadingAssessment) {
      const loadAssessment = async () => {
        setLoadingAssessment(true)
        try {
          // Generate assessment ID from node ID
          const nodeIdStr = node.id.toString()
          const match = nodeIdStr.match(/\d+/)
          const assessmentId = match ? parseInt(match[0], 10) : 1
          
          const nodeName = node.data.name || node.data.label
          const assessmentData = await getAssessmentOverview(assessmentId, nodeName)
          setAssessment(assessmentData)
        } catch (error) {
          console.error('Error loading assessment overview:', error)
          // Fallback to null, AssessmentOverviewModal will handle null case
        } finally {
          setLoadingAssessment(false)
        }
      }
      loadAssessment()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPreAssessment, node])

  // Early return after all hooks
  if (!node) return null

  const nodeData = node.data
  const iconName = nodeData.rawDataJson?.icon as string | undefined
  const IconComponent = getIconComponent(iconName)
  const hasDescription = Boolean(nodeData.description)

  const handleStartAssessment = () => {
    // AssessmentOverviewModal will handle navigation
    setShowPreAssessment(false)
    onClose()
    // Reset assessment when closing
    setAssessment(null)
  }

  const handleClosePreAssessment = () => {
    setShowPreAssessment(false)
    // Reset assessment when closing
    setAssessment(null)
  }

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
            <h2 className="node-detail-modal-title">{nodeData.name || nodeData.label}</h2>
          </div>
          <button className="node-detail-modal-close" onClick={onClose}>
            {ROADMAP_MESSAGES.CLOSE_BUTTON}
          </button>
        </div>

        <div className="node-detail-modal-content">
          {hasDescription && (
            <div className="node-detail-modal-description">
              {nodeData.description}
            </div>
          )}

          {/* Resources Section */}
          <div className="node-detail-modal-section">
            <h3 className="node-detail-modal-section-title">Resources</h3>
            <div className="node-detail-modal-resources">
              <div className="node-detail-modal-resources-column">
                <ul>
                  <li>Documentation</li>
                  <li>Tutorials</li>
                  <li>Video Courses</li>
                </ul>
              </div>
              <div className="node-detail-modal-resources-column">
                <ul>
                  <li>Practice Exercises</li>
                  <li>Code Examples</li>
                  <li>Reference Guides</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Take Assessment Button */}
          <div className="node-detail-modal-actions">
            <button
              className="node-detail-modal-assessment-btn"
              onClick={() => {
                setShowPreAssessment(true)
              }}
            >
              Take Assessment
            </button>
          </div>
        </div>
      </div>

      {/* Assessment Overview Modal */}
      {showPreAssessment && (
        <AssessmentOverviewModal
          assessment={assessment}
          loading={loadingAssessment}
          onClose={handleClosePreAssessment}
          onStart={handleStartAssessment}
        />
      )}
    </div>
  )
}


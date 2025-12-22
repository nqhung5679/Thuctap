import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import type React from 'react'
import type { Node } from '@xyflow/react'
import type { RoadmapFlowNodeData } from '../mappers/roadmapViewFlowMapper'
import type { AssessmentInfo } from '../types'
import { getIconComponent } from '../utils/iconMapper'
import { ROADMAP_MESSAGES } from '../constants/messages'
import { mapApiResponseToAssessmentInfo } from '../services/assessmentService'
import type { AssessmentOverviewApiData } from '../types'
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
  const { id: roadmapIdParam } = useParams<{ id: string }>()
  const [showPreAssessment, setShowPreAssessment] = useState(false)
  const [assessment, setAssessment] = useState<AssessmentInfo | null>(null)
  const [loadingAssessment, setLoadingAssessment] = useState(false)

  // Load assessment overview when opening pre-assessment modal
  useEffect(() => {
    if (!node || !roadmapIdParam || !showPreAssessment) {
      // Reset assessment when modal is closed
      if (!showPreAssessment) {
        setAssessment(null)
        setLoadingAssessment(false)
      }
      return
    }
    
    // Load assessment when modal opens
    if (showPreAssessment && !loadingAssessment) {
      const loadAssessment = () => {
        setLoadingAssessment(true)
        try {
          // Debug: Log node data to see what we're getting from API
          console.log('[NodeDetailModal] Node data:', node.data)
          console.log('[NodeDetailModal] Assessment overview:', node.data.assessmentOverview)
          console.log('[NodeDetailModal] All node.data keys:', Object.keys(node.data))
          
          // Check if assessment overview is already available in node data
          // Support both camelCase and snake_case from API
          const assessmentOverview = (node.data.assessmentOverview || 
            (node.data as any).assessment_overview) as AssessmentOverviewApiData | null | undefined
          
          if (assessmentOverview) {
            console.log('[NodeDetailModal] Found assessment overview:', assessmentOverview)
            // Use assessment overview from node data (already loaded from API)
            const assessmentData = mapApiResponseToAssessmentInfo(assessmentOverview)
            setAssessment(assessmentData)
            setLoadingAssessment(false)
          } else {
            console.warn('[NodeDetailModal] No assessment overview found in node data')
            // This should not happen if API is working correctly
            setAssessment(null)
            setLoadingAssessment(false)
            throw new Error('Assessment overview not available. Please ensure the node has an assessment configured.')
          }
        } catch (error) {
          console.error('Error loading assessment overview:', error)
          setAssessment(null)
          setLoadingAssessment(false)
        }
      }
      loadAssessment()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPreAssessment, node, roadmapIdParam])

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
    <div 
      className="node-detail-modal-overlay" 
      onClick={(e) => {
        // Only close if clicking directly on overlay
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="node-detail-modal"
        onClick={(e) => {
          // Don't close modal when clicking inside, but allow clicks to propagate for nested elements
          e.stopPropagation()
        }}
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

          <div className="node-detail-modal-actions">
            <button
              className="node-detail-modal-assessment-btn"
              onClick={() => {
                // Reset assessment when opening modal to trigger fresh load
                setAssessment(null)
                setShowPreAssessment(true)
              }}
            >
              Take Assessment
            </button>
          </div>

          {/* Resources Section */}
          {nodeData.resources && nodeData.resources.length > 0 && (
            <div className="node-detail-modal-resources">
              <h3 className="node-detail-modal-resources-title">Resources:</h3>
              <div className="node-detail-modal-resources-list">
                {nodeData.resources.map((resource) => {
                  const resourceType = resource.resource_type?.toUpperCase() || 'LINK'
                  const resourceName = resource.name || 'Resource'
                  
                  // Map resource type to display name
                  const getTypeDisplayName = (type: string) => {
                    switch (type) {
                      case 'COURSE':
                        return 'Course'
                      case 'LINK':
                        return 'Link'
                      case 'FILE':
                        return 'File'
                      default:
                        return type
                    }
                  }
                  
                  const typeDisplayName = getTypeDisplayName(resourceType)
                  
                  return (
                    <a
                      key={resource.id}
                      href={resource.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="node-detail-modal-resource-item"
                    >
                      <span className={`node-detail-modal-resource-tag node-detail-modal-resource-tag-${resourceType.toLowerCase()}`}>
                        {typeDisplayName}
                      </span>
                      <span className="node-detail-modal-resource-text">{resourceName}</span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Assessment Overview Modal */}
      {showPreAssessment && (
        <AssessmentOverviewModal
          assessment={assessment}
          loading={loadingAssessment}
          onClose={handleClosePreAssessment}
          onStart={handleStartAssessment}
          roadmapId={roadmapIdParam ? parseInt(roadmapIdParam, 10) : undefined}
        />
      )}
    </div>
  )
}


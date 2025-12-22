import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ReactFlowProvider } from '@xyflow/react'
import { Spin, Alert, Empty, Button } from 'antd'
import { ArrowLeftOutlined, MessageOutlined } from '@ant-design/icons'

import { getRoadmapView } from '../services'
import type { RoadmapViewApiResponse } from '../types'
import {
  mapApiRoadmapToFlowModel,
  type RoadmapFlowModel,
} from '../mappers/roadmapViewFlowMapper'
import { RoadmapFlowView } from './RoadmapFlowView'
import { RoadmapCommunityModal } from './RoadmapCommunityModal'
import { useFormError } from '@/shared/hooks'
import { ROADMAP_MESSAGES } from '../constants/messages'
import { ROUTES } from '@/shared/constants'

import './RoadmapView.css'

export default function RoadmapViewPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [flowModel, setFlowModel] = useState<RoadmapFlowModel | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [roadmapName, setRoadmapName] = useState<string>('')
  const [roadmapDescription, setRoadmapDescription] = useState<string>('')
  const [showCommunityModal, setShowCommunityModal] = useState<boolean>(false)
  const { handleError } = useFormError()

  useEffect(() => {
    const loadRoadmapView = async () => {
      if (!id) {
        setError(ROADMAP_MESSAGES.ID_REQUIRED)
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const roadmapId = parseInt(id, 10)
        if (isNaN(roadmapId)) {
          throw new Error(ROADMAP_MESSAGES.INVALID_ID)
        }

        const response: RoadmapViewApiResponse = await getRoadmapView(roadmapId)

        if (!response.success || !response.data) {
          // Nếu không có builder data (404), hiển thị thông báo thân thiện thay vì lỗi
          const isNotFound = response.success === false && 
            (response.message?.toLowerCase().includes('not found') || 
             response.message?.toLowerCase().includes('builder data'))
          
          if (isNotFound) {
            // Set flowModel null để hiển thị thông báo "Nội dung hiện đang phát triển"
            setFlowModel(null)
            return
          }
          
          // Xử lý lỗi 403 Forbidden
          const isForbidden = response.success === false && 
            (response.message?.toLowerCase().includes('forbidden') || 
             response.message?.toLowerCase().includes('permission'))
          
          if (isForbidden) {
            // Set error message để hiển thị thông báo lỗi quyền truy cập
            setError(ROADMAP_MESSAGES.FORBIDDEN_DESCRIPTION)
            return
          }
          
          const errorMessage =
            response.success === false
              ? response.message || ROADMAP_MESSAGES.LOAD_FAILED
              : ROADMAP_MESSAGES.LOAD_FAILED
          throw new Error(errorMessage)
        }

        const mappedFlowModel = mapApiRoadmapToFlowModel(response.data)
        setFlowModel(mappedFlowModel)
        setRoadmapName(response.data.name)
        setRoadmapDescription(response.data.description || '')
      } catch (err) {
        // Handle 401 gracefully for public access
        const isUnauthorized = 
          (err as any)?.response?.status === 401 ||
          (err as any)?.status === 401
        
        // Check if user is not authenticated
        const { getStorageItem } = await import('@/shared/utils')
        const { STORAGE_KEYS } = await import('@/shared/constants')
        const token = getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN)
        
        if (isUnauthorized && !token) {
          // Public access - don't show error, just set flowModel to null
          // This will show "Nội dung hiện đang phát triển" message
          setFlowModel(null)
          return
        }
        
        const errorMessage =
          err instanceof Error ? err.message : ROADMAP_MESSAGES.LOAD_FAILED
        handleError(err, errorMessage)
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadRoadmapView()
  }, [id, handleError])

  if (loading) {
    return (
      <div className="roadmap-view-container">
        <div className="roadmap-loading-container">
          <Spin size="large" />
          <p>{ROADMAP_MESSAGES.LOADING}</p>
        </div>
      </div>
    )
  }

  if (error) {
    // Kiểm tra nếu là lỗi 403 để hiển thị tiêu đề phù hợp
    const isForbidden = error.toLowerCase().includes('permission') || 
                       error.toLowerCase().includes('quyền')
    
    return (
      <div className="roadmap-view-container">
        <Alert
          message={isForbidden ? ROADMAP_MESSAGES.FORBIDDEN_TITLE : ROADMAP_MESSAGES.ERROR_TITLE}
          description={error}
          type="error"
          showIcon
        />
      </div>
    )
  }

  if (!flowModel || flowModel.nodes.length === 0) {
    return (
      <div className="roadmap-view-container">
        <div className="roadmap-empty-state-container">
          <Empty
            description={
              <div className="roadmap-empty-state-content">
                <h3 className="roadmap-empty-state-title">
                  {ROADMAP_MESSAGES.NO_DATA_TITLE}
                </h3>
                <p className="roadmap-empty-state-description">
                  {ROADMAP_MESSAGES.NO_DATA_DESCRIPTION}
                </p>
              </div>
            }
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            className="roadmap-empty-state"
          />
        </div>
      </div>
    )
  }

  const roadmapId = id ? parseInt(id, 10) : 0

  return (
    <div className="roadmap-view-page">
      <div className="roadmap-view-toolbar">
        <div className="roadmap-view-toolbar-left">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(ROUTES.USER.DASHBOARD)}
            className="roadmap-view-back-btn"
          >
            All Roadmaps
          </Button>
        </div>
        <div className="roadmap-view-toolbar-text">
          <h1 className="roadmap-view-toolbar-title">{roadmapName}</h1>
          {roadmapDescription && (
            <p className="roadmap-view-toolbar-description">{roadmapDescription}</p>
          )}
        </div>
        <div className="roadmap-view-toolbar-right">
          <Button
            type="primary"
            icon={<MessageOutlined />}
            onClick={() => setShowCommunityModal(true)}
            className="roadmap-view-community-btn"
          >
            Community
          </Button>
        </div>
      </div>

      <div className="roadmap-view-layout">
        <section className="roadmap-view-canvas">
          <ReactFlowProvider>
            <RoadmapFlowView
              nodes={flowModel.nodes}
              edges={flowModel.edges}
              roadmapId={roadmapId}
            />
          </ReactFlowProvider>
        </section>
      </div>

      {/* Roadmap Community Modal */}
      {showCommunityModal && (
        <RoadmapCommunityModal
          roadmapId={roadmapId}
          onClose={() => setShowCommunityModal(false)}
        />
      )}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ReactFlowProvider } from '@xyflow/react'
import { Spin, Alert, Empty } from 'antd'

import { getRoadmapView } from '../services'
import type { RoadmapViewApiResponse } from '../types'
import {
  mapApiRoadmapToFlowModel,
  type RoadmapFlowModel,
} from '../mappers/roadmapViewFlowMapper'
import { RoadmapFlowView } from './RoadmapFlowView'
import { useFormError } from '@/shared/hooks'
import { ROADMAP_MESSAGES } from '../constants/messages'

import './RoadmapView.css'

export default function RoadmapViewPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const [flowModel, setFlowModel] = useState<RoadmapFlowModel | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [roadmapName, setRoadmapName] = useState<string>('')
  const [roadmapDescription, setRoadmapDescription] = useState<string>('')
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
    return (
      <div className="roadmap-view-container">
        <Alert
          message={ROADMAP_MESSAGES.ERROR_TITLE}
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

  return (
    <div className="roadmap-view-page">
      <div className="roadmap-view-toolbar">
        <div className="roadmap-view-toolbar-text">
          <h1 className="roadmap-view-toolbar-title">{roadmapName}</h1>
          {roadmapDescription && (
            <p className="roadmap-view-toolbar-description">{roadmapDescription}</p>
          )}
        </div>
      </div>

      <div className="roadmap-view-layout">
        <section className="roadmap-view-canvas">
          <ReactFlowProvider>
            <RoadmapFlowView
              nodes={flowModel.nodes}
              edges={flowModel.edges}
            />
          </ReactFlowProvider>
        </section>
      </div>
    </div>
  )
}

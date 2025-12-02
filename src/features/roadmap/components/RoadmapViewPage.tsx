import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ReactFlowProvider } from '@xyflow/react'
import { Spin, Alert } from 'antd'

import { getRoadmapBuilder } from '../services'
import type { RoadmapBuilderApiResponse } from '../types'
import {
  mapApiRoadmapToFlowModel,
  type RoadmapFlowModel,
} from '../mappers/roadmapBuilderFlowMapper'
import { RoadmapFlowView } from './RoadmapFlowView'
import { useFormError } from '@/shared/hooks'

import './RoadmapBuilder.css'

export default function RoadmapViewPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const [flowModel, setFlowModel] = useState<RoadmapFlowModel | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [roadmapName, setRoadmapName] = useState<string>('')
  const { handleError } = useFormError()

  useEffect(() => {
    const loadRoadmapBuilder = async () => {
      if (!id) {
        setError('Roadmap ID is required')
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const roadmapId = parseInt(id, 10)
        if (isNaN(roadmapId)) {
          throw new Error('Invalid roadmap ID')
        }

        const response: RoadmapBuilderApiResponse = await getRoadmapBuilder(roadmapId)

        if (!response.success || !response.data) {
          const errorMessage = response.success === false
            ? response.message || 'Failed to load roadmap'
            : 'Failed to load roadmap'
          throw new Error(errorMessage)
        }

        const mappedFlowModel = mapApiRoadmapToFlowModel(response.data)
        setFlowModel(mappedFlowModel)
        setRoadmapName(response.data.name)
      } catch (err) {
        console.error('Error loading roadmap:', err)
        const errorMessage = err instanceof Error ? err.message : 'Failed to load roadmap'
        handleError(err, errorMessage)
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadRoadmapBuilder()
  }, [id, handleError])

  if (loading) {
    return (
      <div className="roadmap-builder-container">
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <Spin size="large" />
          <p>Đang tải roadmap...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="roadmap-builder-container">
        <Alert
          message="Lỗi"
          description={error}
          type="error"
          showIcon
        />
      </div>
    )
  }

  if (!flowModel || flowModel.nodes.length === 0) {
    return (
      <div className="roadmap-builder-container">
        <Alert
          message="Không có dữ liệu"
          description="Roadmap này chưa có dữ liệu builder."
          type="info"
          showIcon
        />
      </div>
    )
  }

  return (
    <div className="roadmap-builder-page">
      <div className="roadmap-builder-toolbar">
        <div className="roadmap-builder-toolbar-text">
          <h1 className="roadmap-builder-toolbar-title">{roadmapName}</h1>
        </div>
      </div>

      <div className="roadmap-builder-layout">
        <section className="roadmap-builder-canvas">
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

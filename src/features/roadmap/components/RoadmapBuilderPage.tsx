// 1. React imports
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'

// 2. Third-party libraries
// (No third-party imports needed)

// 3. Internal imports
import RoadmapBuilder from './RoadmapBuilder'
import { getRoadmapJson } from '../services'
import type { RoadmapJson } from '../types'
import { useFormError } from '@/shared/hooks'

/**
 * RoadmapBuilderPage Component
 * Page wrapper for RoadmapBuilder that loads roadmap JSON data
 */
function RoadmapBuilderPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const [roadmapJson, setRoadmapJson] = useState<RoadmapJson | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { handleError } = useFormError()

  useEffect(() => {
    const loadRoadmapJson = async () => {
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

        const json = await getRoadmapJson(roadmapId)
        setRoadmapJson(json)
      } catch (err) {
        console.error('Error loading roadmap JSON:', err)
        const errorMessage = err instanceof Error ? err.message : 'Failed to load roadmap JSON'
        handleError(err, errorMessage)
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadRoadmapJson()
  }, [id, handleError])

  return <RoadmapBuilder roadmapJson={roadmapJson} loading={loading} error={error} />
}

export default RoadmapBuilderPage


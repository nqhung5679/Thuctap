import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button, Card, Progress, Statistic, Space, Typography } from 'antd'
import { CheckCircleOutlined, ClockCircleOutlined, CalendarOutlined, TrophyOutlined } from '@ant-design/icons'
import { ROUTES } from '@/shared/constants'
import './AssessmentResultPage.css'

const { Title, Text } = Typography

interface AssessmentResultData {
  sessionId: number
  submittedAt: string
  timeTaken: number
  status: string
  finalScore: number
  maxScore: number
  assessmentId?: number // Thêm assessmentId để navigate
  passingScore?: number // Điểm đạt (percentage, ví dụ: 70)
  roadmapId?: number // ID của roadmap để quay lại trang view roadmap
}

interface LocationState {
  resultData?: AssessmentResultData
  assessmentTitle?: string
  roadmapId?: number // Có thể truyền từ location.state
}

export function AssessmentResultPage(): React.ReactElement {
  const navigate = useNavigate()
  const location = useLocation()
  const [resultData, setResultData] = useState<AssessmentResultData | null>(null)
  const [assessmentTitle, setAssessmentTitle] = useState<string>('')
  const [roadmapId, setRoadmapId] = useState<number | undefined>(undefined)

  useEffect(() => {
    const state = location.state as LocationState | null
    
    let resultDataFromState = state?.resultData
    let assessmentTitleFromState = state?.assessmentTitle
    let roadmapIdFromState = state?.roadmapId
    
    if (!resultDataFromState) {
      try {
        const stored = sessionStorage.getItem('assessment_result_data')
        if (stored) {
          const parsed = JSON.parse(stored)
          const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
          if (parsed.timestamp && parsed.timestamp > fiveMinutesAgo) {
            resultDataFromState = parsed.resultData
            assessmentTitleFromState = parsed.assessmentTitle
            roadmapIdFromState = parsed.roadmapId || parsed.resultData?.roadmapId
            sessionStorage.removeItem('assessment_result_data')
          }
        }
      } catch (e) {
        console.warn('Failed to read from sessionStorage:', e)
      }
    }
    
    if (resultDataFromState) {
      if (resultDataFromState.finalScore !== undefined && resultDataFromState.maxScore !== undefined) {
        setResultData(resultDataFromState)
        if (assessmentTitleFromState) {
          setAssessmentTitle(assessmentTitleFromState)
        }
        const roadmapIdToSet = resultDataFromState.roadmapId || roadmapIdFromState
        if (roadmapIdToSet) {
          setRoadmapId(roadmapIdToSet)
        }
      } else {
        console.error('Invalid result data:', resultDataFromState)
        navigate(ROUTES.USER.DASHBOARD)
      }
    } else {
      console.warn('No result data in location.state or sessionStorage')
      navigate(ROUTES.USER.DASHBOARD)
    }
  }, [location, navigate])

  if (!resultData) {
    return (
      <div className="assessment-result-page-loading">
        <div>Đang tải kết quả...</div>
      </div>
    )
  }

  const percentage = Math.round((resultData.finalScore / resultData.maxScore) * 100)
  const passingScore = resultData.passingScore
  const isPassed = passingScore !== undefined ? percentage >= passingScore : undefined
  
  const timeTakenMinutes = Math.floor(resultData.timeTaken / 60)
  const timeTakenSeconds = resultData.timeTaken % 60
  const submittedDate = new Date(resultData.submittedAt)
  const formattedDateOnly = submittedDate.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const formattedTime = submittedDate.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const formattedDate =`${formattedTime} ${formattedDateOnly} `

  const getScoreColor = () => {
    if (percentage >= 80) return '#10b981' // Green
    if (percentage >= 60) return '#3b82f6' // Blue
    if (percentage >= 50) return '#f59e0b' // Orange
    return '#ef4444' // Red
  }

  const getScoreIcon = () => {
    if (percentage >= 80) return <TrophyOutlined style={{ fontSize: 48, color: getScoreColor() }} />
    return <CheckCircleOutlined style={{ fontSize: 48, color: getScoreColor() }} />
  }

  const getScoreMessage = () => {
    if (percentage >= 90) return 'Xuất sắc!'
    if (percentage >= 80) return 'Tốt lắm!'
    if (percentage >= 70) return 'Khá tốt!'
    if (percentage >= 60) return 'Đạt yêu cầu'
    if (percentage >= 50) return 'Cần cố gắng thêm'
    return 'Cần ôn tập lại'
  }

  return (
    <div className="assessment-result-page">
      <div className="assessment-result-container">
        <div className="assessment-result-header">
          <Title level={2} className="assessment-result-title">
            {assessmentTitle}
          </Title>
          <Text type="secondary" className="assessment-result-subtitle">
            Kết quả bài kiểm tra
          </Text>
        </div>

        <Card className="assessment-result-main-card">
          <div className="assessment-result-icon-wrapper">
            {getScoreIcon()}
          </div>
          
          <Title level={1} className="assessment-result-score-title" style={{ color: getScoreColor() }}>
            {resultData.finalScore} / {resultData.maxScore}
          </Title>
          
          <Text className="assessment-result-percentage" style={{ color: getScoreColor() }}>
            {percentage}%
          </Text>
          
          <Text className="assessment-result-message">
            {getScoreMessage()}
          </Text>

          <Progress
            percent={percentage}
            strokeColor={getScoreColor()}
            showInfo={false}
            className="assessment-result-progress"
          />
        </Card>

        <div className="assessment-result-stats">
          <Card className="assessment-result-stat-card">
            <Statistic
              title="Thời gian làm bài"
              value={`${timeTakenMinutes}:${timeTakenSeconds.toString().padStart(2, '0')}`}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#3b82f6' }}
            />
          </Card>

          <Card className="assessment-result-stat-card">
            <Statistic
              title="Ngày nộp bài"
              value={formattedDate}
              prefix={<CalendarOutlined />}
              valueStyle={{ fontSize: '1rem', color: '#6b7280' }}
            />
          </Card>

          <Card className="assessment-result-stat-card">
            <Statistic
              title="Trạng thái"
              value={resultData.status === 'completed' ? 'Hoàn thành' : resultData.status}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </div>

        <div className="assessment-result-actions">
          <Space size="large">
            <Button
              type="primary"
              size="large"
              onClick={() => {
                const assessmentId = resultData.assessmentId
                if (assessmentId) {
                  navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', assessmentId.toString()), {
                    state: {
                      sessionId: resultData.sessionId,
                      reviewMode: true,
                      roadmapId: roadmapId,
                    },
                  })
                } else {
                  navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', '1'), {
                    state: {
                      sessionId: resultData.sessionId,
                      reviewMode: true,
                      roadmapId: roadmapId,
                    },
                  })
                }
              }}
              className="assessment-result-btn-review"
            >
              Xem lại đáp án
            </Button>
            
            {(isPassed === false || isPassed === undefined) && (
              <Button
                type="default"
                size="large"
                onClick={() => {
                  const assessmentId = resultData.assessmentId
                  if (assessmentId) {
                    navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', assessmentId.toString()), {
                      state: { roadmapId: roadmapId },
                    })
                  } else {
                    navigate(ROUTES.USER.DASHBOARD)
                  }
                }}
                className="assessment-result-btn-retry"
              >
                Làm lại
              </Button>
            )}
            
            <Button
              size="large"
              onClick={() => {
                if (roadmapId) {
                  navigate(ROUTES.USER.ROADMAP_VIEW.replace(':id', roadmapId.toString()))
                } else {
                  navigate(ROUTES.USER.DASHBOARD)
                }
              }}
              className="assessment-result-btn-primary"
            >
              Về lộ trình
            </Button>
          </Space>
        </div>
      </div>
    </div>
  )
}


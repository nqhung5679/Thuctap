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
  const [assessmentTitle, setAssessmentTitle] = useState<string>('Bài kiểm tra')
  const [roadmapId, setRoadmapId] = useState<number | undefined>(undefined)

  useEffect(() => {
    const state = location.state as LocationState | null
    
    // Thử lấy từ state trước, nếu không có thì thử lấy từ sessionStorage
    let resultDataFromState = state?.resultData
    let assessmentTitleFromState = state?.assessmentTitle
    let roadmapIdFromState = state?.roadmapId
    
    if (!resultDataFromState) {
      // Fallback: Lấy từ sessionStorage nếu state bị mất
      try {
        const stored = sessionStorage.getItem('assessment_result_data')
        if (stored) {
          const parsed = JSON.parse(stored)
          // Chỉ dùng nếu data còn mới (trong vòng 5 phút)
          const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
          if (parsed.timestamp && parsed.timestamp > fiveMinutesAgo) {
            resultDataFromState = parsed.resultData
            assessmentTitleFromState = parsed.assessmentTitle
            roadmapIdFromState = parsed.roadmapId || parsed.resultData?.roadmapId
            // Xóa sau khi dùng
            sessionStorage.removeItem('assessment_result_data')
            
            if (process.env.NODE_ENV === 'development') {
              console.log('AssessmentResultPage - Restored data from sessionStorage:', resultDataFromState)
            }
          }
        }
      } catch (e) {
        console.warn('Failed to read from sessionStorage:', e)
      }
    }
    
    if (resultDataFromState) {
      // Debug log
      if (process.env.NODE_ENV === 'development') {
        console.log('AssessmentResultPage - Received data:', resultDataFromState)
      }
      
      // Đảm bảo dữ liệu hợp lệ
      if (resultDataFromState.finalScore !== undefined && resultDataFromState.maxScore !== undefined) {
        setResultData(resultDataFromState)
        if (assessmentTitleFromState) {
          setAssessmentTitle(assessmentTitleFromState)
        }
        // Lấy roadmapId từ resultData hoặc state
        const roadmapIdToSet = resultDataFromState.roadmapId || roadmapIdFromState
        if (roadmapIdToSet) {
          setRoadmapId(roadmapIdToSet)
        }
      } else {
        console.error('Invalid result data:', resultDataFromState)
        // Nếu dữ liệu không hợp lệ, redirect về dashboard
        navigate(ROUTES.USER.DASHBOARD)
      }
    } else {
      // Nếu không có data, redirect về dashboard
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
  const passingScore = resultData.passingScore ?? 70 // Mặc định 70% nếu không có
  const isPassed = percentage >= passingScore
  
  const timeTakenMinutes = Math.floor(resultData.timeTaken / 60)
  const timeTakenSeconds = resultData.timeTaken % 60
  const submittedDate = new Date(resultData.submittedAt)
  // Format ngày và giờ riêng để bỏ từ "lúc"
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

  // Xác định màu sắc và icon dựa trên điểm số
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
        {/* Header */}
        <div className="assessment-result-header">
          <Title level={2} className="assessment-result-title">
            {assessmentTitle}
          </Title>
          <Text type="secondary" className="assessment-result-subtitle">
            Kết quả bài kiểm tra
          </Text>
        </div>

        {/* Main Result Card */}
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

        {/* Statistics Cards */}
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

        {/* Action Buttons */}
        <div className="assessment-result-actions">
          <Space size="large">
            {/* Nút "Xem lại đáp án" - luôn hiển thị */}
            <Button
              type="primary"
              size="large"
              onClick={() => {
                // Navigate to AssessmentPage in review mode
                const assessmentId = resultData.assessmentId
                if (assessmentId) {
                  navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', assessmentId.toString()), {
                    state: {
                      sessionId: resultData.sessionId,
                      reviewMode: true,
                    },
                  })
                } else {
                  // Fallback: navigate with sessionId
                  navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', '1'), {
                    state: {
                      sessionId: resultData.sessionId,
                      reviewMode: true,
                    },
                  })
                }
              }}
              className="assessment-result-btn-review"
            >
              Xem lại đáp án
            </Button>
            
            {/* Nút "Làm lại" - chỉ hiển thị khi TRƯỢT (< passingScore) */}
            {!isPassed && (
              <Button
                type="default"
                size="large"
                onClick={() => {
                  // Navigate về trang assessment để làm lại bài
                  const assessmentId = resultData.assessmentId
                  if (assessmentId) {
                    navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', assessmentId.toString()))
                  } else {
                    navigate(ROUTES.USER.DASHBOARD)
                  }
                }}
                className="assessment-result-btn-retry"
              >
                Làm lại
              </Button>
            )}
            
            {/* Nút "Về lộ trình" - luôn hiển thị */}
            <Button
              size="large"
              onClick={() => {
                // Điều hướng về trang roadmap view nếu có roadmapId, nếu không thì về dashboard
                if (roadmapId) {
                  navigate(ROUTES.USER.ROADMAP_VIEW.replace(':id', roadmapId.toString()))
                } else {
                  // Fallback: về dashboard nếu không có roadmapId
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


import { useEffect, useState, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button, Card, Space, Typography } from 'antd'
import { ClockCircleOutlined, CalendarOutlined } from '@ant-design/icons'
import { ROUTES } from '@/shared/constants'
import { getScoreColor, getScoreMessage, formatTimeTaken } from '../utils/assessmentUtils'
import './AssessmentResultPage.css'

const { Title, Text } = Typography

const CONFETTI_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#fbbf24']
const CONFETTI_COUNT = 150
const ANIMATION_FRAMES = 180

interface ConfettiParticle {
  x: number
  y: number
  w: number
  h: number
  color: string
  rotation: number
  rotationSpeed: number
  speedX: number
  speedY: number
  gravity: number
}

function createConfettiParticles(width: number, height: number): ConfettiParticle[] {
  const particles: ConfettiParticle[] = []
  for (let i = 0; i < CONFETTI_COUNT; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height - height,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)] as string,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      speedX: (Math.random() - 0.5) * 3,
      speedY: Math.random() * 3 + 2,
      gravity: 0.1,
    })
  }
  return particles
}

function renderConfettiParticle(
  ctx: CanvasRenderingContext2D,
  particle: ConfettiParticle,
  alpha: number
): void {
  ctx.save()
  ctx.translate(particle.x + particle.w / 2, particle.y + particle.h / 2)
  ctx.rotate((particle.rotation * Math.PI) / 180)
  ctx.fillStyle = particle.color
  ctx.globalAlpha = alpha
  ctx.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h)
  ctx.restore()
}

function updateConfettiPosition(particle: ConfettiParticle): void {
  particle.x += particle.speedX
  particle.y += particle.speedY
  particle.speedY += particle.gravity
  particle.rotation += particle.rotationSpeed
}

function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    
    const confetti = createConfettiParticles(canvas.width, canvas.height)
    
    let animationId: number
    let frame = 0
    
    const animate = () => {
      if (frame >= ANIMATION_FRAMES) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        return
      }
      
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const alpha = Math.max(0, 1 - frame / ANIMATION_FRAMES)
      
      confetti.forEach(p => {
        renderConfettiParticle(ctx, p, alpha)
        updateConfettiPosition(p)
      })
      
      frame++
      animationId = requestAnimationFrame(animate)
    }
    
    animate()
    
    return () => cancelAnimationFrame(animationId)
  }, [])
  
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    />
  )
}

interface CircularProgressProps {
  percentage: number
  color: string
}

function CircularProgress({ percentage, color }: CircularProgressProps) {
  const [animatedPercent, setAnimatedPercent] = useState(0)
  const animationRef = useRef<number | null>(null)
  
  useEffect(() => {
    const duration = 1500
    const startTime = performance.now()
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedPercent(Math.round(eased * percentage))
      
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }
    
    animationRef.current = requestAnimationFrame(animate)
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [percentage])

  const size = 190
  const strokeWidth = 20
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (animatedPercent / 100) * circumference

  return (
    <div className="circular-progress-wrapper">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="circular-progress-svg">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transform: 'rotate(90deg) scaleX(-1)',
            transformOrigin: '50% 50%',
            transition: 'stroke-dashoffset 0.1s ease-out',
          }}
        />
      </svg>
      <div className="circular-progress-text" style={{ color }}>
        {animatedPercent}%
      </div>
    </div>
  )
}

interface AssessmentResultData {
  sessionId: number
  submittedAt: string
  timeTaken: number
  status: string
  finalScore: number
  maxScore: number
  assessmentId?: number
  passingScore?: number
  roadmapId?: number
}

interface LocationState {
  resultData?: AssessmentResultData
  assessmentTitle?: string
  roadmapId?: number
}


function formatSubmittedDate(submittedAt: string): { time: string; date: string } {
  const submittedDate = new Date(submittedAt)
  const userLocale = navigator.language || 'vi-VN'
  
  const date = submittedDate.toLocaleDateString(userLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  
  const time = submittedDate.toLocaleTimeString(userLocale, {
    hour: '2-digit',
    minute: '2-digit',
  })
  
  return { time, date }
}

function loadResultFromSessionStorage(): { resultData?: AssessmentResultData; assessmentTitle?: string; roadmapId?: number } | null {
  try {
    const stored = sessionStorage.getItem('assessment_result_data')
    if (!stored) return null
    
    const parsed = JSON.parse(stored)
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000
    
    if (parsed.timestamp && parsed.timestamp > fiveMinutesAgo) {
      sessionStorage.removeItem('assessment_result_data')
      return {
        resultData: parsed.resultData,
        assessmentTitle: parsed.assessmentTitle,
        roadmapId: parsed.roadmapId || parsed.resultData?.roadmapId,
      }
    }
  } catch {
    // Ignore storage error
  }
  return null
}

function saveResultToSessionStorage(resultData: AssessmentResultData, assessmentTitle: string, roadmapId?: number): void {
  try {
    sessionStorage.setItem('assessment_result_data', JSON.stringify({
      resultData,
      assessmentTitle,
      roadmapId,
      timestamp: Date.now()
    }))
  } catch {
    // Ignore storage error
  }
}

export function AssessmentResultPage(): React.ReactElement {
  const navigate = useNavigate()
  const location = useLocation()
  const [resultData, setResultData] = useState<AssessmentResultData | null>(null)
  const [assessmentTitle, setAssessmentTitle] = useState<string>('')
  const [roadmapId, setRoadmapId] = useState<number | undefined>(undefined)

  useEffect(() => {
    const state = location.state as LocationState | null
    
    let data = state?.resultData
    let title = state?.assessmentTitle
    let rmId = state?.roadmapId
    
    if (!data) {
      const stored = loadResultFromSessionStorage()
      if (stored) {
        data = stored.resultData
        title = stored.assessmentTitle
        rmId = stored.roadmapId
      }
    }
    
    if (!data || data.finalScore === undefined || data.maxScore === undefined) {
      navigate(ROUTES.USER.DASHBOARD)
      return
    }
    
    setResultData(data)
    if (title) setAssessmentTitle(title)
    setRoadmapId(data.roadmapId || rmId)
  }, [location, navigate])

  if (!resultData) {
    return (
      <div className="assessment-result-page-loading">
        <div>Đang tải kết quả...</div>
      </div>
    )
  }

  const percentage = Math.round((resultData.finalScore / resultData.maxScore) * 100)
  const isPassed = resultData.passingScore !== undefined ? percentage >= resultData.passingScore : undefined
  const { time, date } = formatSubmittedDate(resultData.submittedAt)
  const scoreColor = getScoreColor(percentage)

  const handleReviewAnswers = () => {
    saveResultToSessionStorage(resultData, assessmentTitle, roadmapId)
    
    const assessmentId = resultData.assessmentId || 1
    navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', assessmentId.toString()), {
      state: {
        sessionId: resultData.sessionId,
        reviewMode: true,
        roadmapId,
        timeTaken: resultData.timeTaken,
      },
    })
  }

  const handleRetry = () => {
    const assessmentId = resultData.assessmentId
    if (assessmentId) {
      navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', assessmentId.toString()), {
        state: { roadmapId },
      })
    } else {
      navigate(ROUTES.USER.DASHBOARD)
    }
  }

  const handleBackToRoadmap = () => {
    if (roadmapId) {
      navigate(ROUTES.USER.ROADMAP_VIEW.replace(':id', roadmapId.toString()))
    } else {
      navigate(ROUTES.USER.DASHBOARD)
    }
  }

  return (
    <div className="assessment-result-page">
      <Confetti />
      <div className="assessment-result-container">
        <Card className="assessment-result-main-card">
          <div className="assessment-result-header-inline">
            <Text className="assessment-result-subtitle">Kết quả bài kiểm tra</Text>
            <Title level={3} className="assessment-result-title-inline">{assessmentTitle}</Title>
          </div>

          <div className="assessment-result-content">
            <CircularProgress percentage={percentage} color={scoreColor} />
            
            <div className="assessment-result-score-section">
              <Title level={1} className="assessment-result-score-title" style={{ color: scoreColor }}>
                {resultData.finalScore}<span className="score-divider">/</span>{resultData.maxScore}
              </Title>
              <Text className="assessment-result-message">{getScoreMessage(percentage)}</Text>
            </div>
          </div>

          <div className="assessment-result-stats-inline">
            <div className="stat-item">
              <ClockCircleOutlined className="stat-icon" />
              <div className="stat-content">
                <span className="stat-label">Thời gian</span>
                <span className="stat-value">{formatTimeTaken(resultData.timeTaken)}</span>
              </div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <CalendarOutlined className="stat-icon" />
              <div className="stat-content">
                <span className="stat-label">Nộp bài</span>
                <span className="stat-value">{time} - {date}</span>
              </div>
            </div>
          </div>
        </Card>

        <div className="assessment-result-actions">
          <Space size="large">
            <Button
              type="primary"
              size="large"
              onClick={handleReviewAnswers}
              className="assessment-result-btn-review"
            >
              Xem lại đáp án
            </Button>
            
            {(isPassed === false || isPassed === undefined) && (
              <Button
                type="default"
                size="large"
                onClick={handleRetry}
                className="assessment-result-btn-retry"
              >
                Làm lại
              </Button>
            )}
            
            <Button
              size="large"
              onClick={handleBackToRoadmap}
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

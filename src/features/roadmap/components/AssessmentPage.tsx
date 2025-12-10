import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button, Progress, Modal, Radio, Checkbox, Input, Space, Alert } from 'antd'
import type {
  AssessmentSession,
  AssessmentQuestion,
  AssessmentAnswer,
  QuestionType,
} from '../types'
import { ROUTES } from '@/shared/constants'
import './AssessmentPage.css'

const { TextArea } = Input

export function AssessmentPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [session, setSession] = useState<AssessmentSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)

  // Load assessment questions
  useEffect(() => {
    const loadAssessment = async () => {
      if (!id) {
        navigate(ROUTES.USER.DASHBOARD)
        return
      }

      setLoading(true)
      try {
        // TODO: Replace with actual API call
        // Generate 5 questions with different types
        const generateMockQuestions = (): AssessmentQuestion[] => {
          const questionTemplates = [
            {
              type: 'single_choice' as QuestionType,
              question: 'React là gì?',
              options: [
                { id: 'a', text: 'Một framework JavaScript', isCorrect: false },
                { id: 'b', text: 'Một thư viện JavaScript', isCorrect: true },
                { id: 'c', text: 'Một ngôn ngữ lập trình', isCorrect: false },
                { id: 'd', text: 'Một database', isCorrect: false },
              ],
            },
            {
              type: 'multiple_choice' as QuestionType,
              question: 'Chọn các tính năng của React (có thể chọn nhiều):',
              options: [
                { id: 'a', text: 'Virtual DOM', isCorrect: true },
                { id: 'b', text: 'Component-based', isCorrect: true },
                { id: 'c', text: 'Server-side rendering', isCorrect: true },
                { id: 'd', text: 'Two-way data binding', isCorrect: false },
              ],
            },
            {
              type: 'true_false' as QuestionType,
              question: 'React chỉ có thể được sử dụng với JavaScript.',
              options: [
                { id: 'true', text: 'Đúng', isCorrect: false },
                { id: 'false', text: 'Sai', isCorrect: true },
              ],
            },
            {
              type: 'fill_blank' as QuestionType,
              question: 'React được phát triển bởi _____',
              correctAnswer: 'Facebook',
            },
            {
              type: 'essay' as QuestionType,
              question: 'Giải thích ngắn gọn về Virtual DOM trong React.',
            },
          ]

          // Generate 5 questions
          return questionTemplates.map((template, index) => ({
            id: `q${index + 1}`,
            questionNumber: index + 1,
            type: template.type,
            question: template.question,
            options: template.options,
            correctAnswer: template.correctAnswer,
            points: 5,
          }))
        }

        const questions = generateMockQuestions()
        const initialTime = 30 * 60 // 30 minutes in seconds

        const newSession: AssessmentSession = {
          assessmentId: parseInt(id, 10),
          questions,
          answers: [],
          startTime: new Date(),
          timeRemaining: initialTime,
          currentQuestionIndex: 0,
        }

        setSession(newSession)
        setTimeRemaining(initialTime)
      } catch (error) {
        console.error('Error loading assessment:', error)
      } finally {
        setLoading(false)
      }
    }

    loadAssessment()
  }, [id, navigate])

  // Timer countdown
  useEffect(() => {
    if (!session || timeRemaining <= 0) return

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Auto submit when time runs out
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [session, timeRemaining])

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const currentQuestion = session?.questions[session.currentQuestionIndex]
  const currentAnswer = session?.answers.find(
    (a) => a.questionId === currentQuestion?.id,
  )

  const answeredCount = session?.answers.length || 0
  const progress = session
    ? Math.round((answeredCount / session.questions.length) * 100)
    : 0

  const handleAnswerChange = useCallback(
    (questionId: string, answer: string | string[]) => {
      if (!session) return

      setSession((prev) => {
        if (!prev) return prev

        const existingAnswerIndex = prev.answers.findIndex(
          (a) => a.questionId === questionId,
        )

        let newAnswers: AssessmentAnswer[]
        if (existingAnswerIndex >= 0) {
          // Update existing answer
          newAnswers = [...prev.answers]
          newAnswers[existingAnswerIndex] = {
            questionId,
            answer,
          }
        } else {
          // Add new answer
          newAnswers = [
            ...prev.answers,
            {
              questionId,
              answer,
            },
          ]
        }

        return {
          ...prev,
          answers: newAnswers,
        }
      })
    },
    [session],
  )

  const handlePrevious = () => {
    if (!session) return
    if (session.currentQuestionIndex > 0) {
      setSession({
        ...session,
        currentQuestionIndex: session.currentQuestionIndex - 1,
      })
    }
  }

  const handleNext = () => {
    if (!session) return
    if (session.currentQuestionIndex < session.questions.length - 1) {
      setSession({
        ...session,
        currentQuestionIndex: session.currentQuestionIndex + 1,
      })
    }
  }

  const handleQuestionNav = (index: number) => {
    if (!session) return
    setSession({
      ...session,
      currentQuestionIndex: index,
    })
  }

  const isQuestionAnswered = (questionId: string): boolean => {
    if (!session) return false
    return session.answers.some((a) => a.questionId === questionId)
  }

  const isAllQuestionsAnswered = (): boolean => {
    if (!session) return false
    return session.answers.length === session.questions.length
  }

  const handleSubmit = () => {
    if (!session) return
    setShowSubmitModal(true)
  }

  const confirmSubmit = () => {
    if (!session) return

    // TODO: Submit to API
    console.log('Submitting assessment:', {
      assessmentId: session.assessmentId,
      answers: session.answers,
      timeSpent: 30 * 60 - timeRemaining,
    })

    // Navigate to results page (TODO: Create results page)
    navigate(ROUTES.USER.DASHBOARD)
  }

  if (loading) {
    return (
      <div className="assessment-page-loading">
        <div className="assessment-page-loading-content">
          <p>Đang tải bài kiểm tra...</p>
        </div>
      </div>
    )
  }

  if (!session || !currentQuestion) {
    return (
      <div className="assessment-page-error">
        <Alert
          message="Lỗi"
          description="Không thể tải bài kiểm tra. Vui lòng thử lại sau."
          type="error"
          showIcon
        />
      </div>
    )
  }

  return (
    <div className="assessment-page">
      {/* Header với timer */}
      <div className="assessment-page-header">
        <div className="assessment-page-header-left">
          <h1 className="assessment-page-title">Bài kiểm tra</h1>
          <div className="assessment-page-info">
            <span>
              Câu {session.currentQuestionIndex + 1} / {session.questions.length}
            </span>
            <span>•</span>
            <span>Đã trả lời: {answeredCount} / {session.questions.length}</span>
          </div>
        </div>
        <div className="assessment-page-timer">
          <div className={`assessment-page-timer-display ${timeRemaining < 300 ? 'warning' : ''}`}>
            ⏱️ {formatTime(timeRemaining)}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="assessment-page-progress">
        <Progress percent={progress} showInfo={false} strokeColor="#3b82f6" />
      </div>

      {/* Main content */}
      <div className="assessment-page-content">
        <div className="assessment-page-question-section">
          <div className="assessment-page-question-header">
            <span className="assessment-page-question-number">
              Câu {currentQuestion.questionNumber}
            </span>
            <span className="assessment-page-question-points">
              ({currentQuestion.points} điểm)
            </span>
          </div>

          <div className="assessment-page-question-text">
            {currentQuestion.question}
          </div>

          {/* Answer section based on question type */}
          <div className="assessment-page-answer-section">
            {/* Single choice - Radio button */}
            {(currentQuestion.type === 'single_choice' || currentQuestion.type === 'true_false') && (
              <Radio.Group
                value={currentAnswer?.answer as string}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  {currentQuestion.options?.map((option) => (
                    <Radio key={option.id} value={option.id} className="assessment-radio-option">
                      {option.text}
                    </Radio>
                  ))}
                </Space>
              </Radio.Group>
            )}

            {/* Multiple choice - Checkbox */}
            {currentQuestion.type === 'multiple_choice' && (
              <Checkbox.Group
                value={
                  Array.isArray(currentAnswer?.answer)
                    ? (currentAnswer.answer as string[])
                    : currentAnswer?.answer
                    ? [currentAnswer.answer as string]
                    : []
                }
                onChange={(checkedValues) =>
                  handleAnswerChange(currentQuestion.id, checkedValues as string[])
                }
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  {currentQuestion.options?.map((option) => (
                    <Checkbox key={option.id} value={option.id} className="assessment-checkbox-option">
                      {option.text}
                    </Checkbox>
                  ))}
                </Space>
              </Checkbox.Group>
            )}

            {/* Fill in the blank - Input */}
            {currentQuestion.type === 'fill_blank' && (
              <Input
                value={currentAnswer?.answer as string}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder="Nhập câu trả lời của bạn"
                size="large"
                className="assessment-fill-blank-input"
              />
            )}

            {/* Essay - TextArea */}
            {currentQuestion.type === 'essay' && (
              <TextArea
                value={currentAnswer?.answer as string}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder="Nhập câu trả lời của bạn"
                rows={6}
                className="assessment-essay-textarea"
              />
            )}
          </div>

          {/* Navigation buttons */}
          <div className="assessment-page-question-navigation">
            <Button
              onClick={handlePrevious}
              disabled={session.currentQuestionIndex === 0}
              size="large"
            >
              ← Câu trước
            </Button>
            <Button
              type="primary"
              onClick={handleNext}
              disabled={session.currentQuestionIndex === session.questions.length - 1}
              size="large"
            >
              Câu sau →
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="assessment-page-sidebar">
          <h3 className="assessment-page-sidebar-title">Danh sách câu hỏi</h3>
          <div className="assessment-page-question-grid">
            {session.questions.map((question, index) => {
              const isAnswered = isQuestionAnswered(question.id)
              const isActive = index === session.currentQuestionIndex

              return (
                <button
                  key={question.id}
                  className={`assessment-page-question-nav-btn ${isAnswered ? 'answered' : ''} ${isActive ? 'active' : ''}`}
                  onClick={() => handleQuestionNav(index)}
                >
                  {question.questionNumber}
                </button>
              )
            })}
          </div>

          {/* Submit button */}
          <div className="assessment-page-sidebar-submit">
            <Button
              type="primary"
              className="assessment-submit-btn"
              onClick={handleSubmit}
              disabled={!isAllQuestionsAnswered()}
              size="large"
              block
            >
              Nộp bài
            </Button>
          </div>
        </div>
      </div>

      {/* Submit confirmation modal */}
      <Modal
        title="Xác nhận nộp bài"
        open={showSubmitModal}
        onOk={confirmSubmit}
        onCancel={() => setShowSubmitModal(false)}
        okText="Nộp bài"
        cancelText="Hủy"
      >
        <p>Bạn có chắc chắn muốn nộp bài không? Sau khi nộp bài, bạn không thể chỉnh sửa câu trả lời.</p>
      </Modal>
    </div>
  )
}


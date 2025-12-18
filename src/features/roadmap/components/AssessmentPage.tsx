import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Button, Progress, Modal, Radio, Checkbox, Input, Space, Alert, Typography } from 'antd'
import { ExclamationCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, FlagOutlined, FlagFilled } from '@ant-design/icons'
import type {
  AssessmentSession,
  AssessmentQuestion,
  AssessmentAnswer,
  SessionQuestionItem,
  SessionHistoryDetailApiResponse,
} from '../types'
import { ROUTES } from '@/shared/constants'
import { startSession, getSessionDetails, submitAssessment, getSessionHistoryDetail } from '../services/sessionApi'
import {
  mapApiQuestionToFrontend,
  extractAnswerData,
  parseUserAnswer,
  isAnswerEmpty,
  formatTime,
  normalizeToLowercase,
  normalizeArrayToLowercase,
  findQuestionById,
  findAnswerByQuestionId,
  mapOptionIdToKey,
} from '../utils/assessmentUtils'
import './AssessmentPage.css'

const { TextArea } = Input
const { Text } = Typography

interface ReviewModeState {
  isReviewMode: boolean
  reviewData: SessionHistoryDetailApiResponse['data'] | null
  timeTaken: number
  timeTakenFromResultPage: number | undefined
}

interface SessionState {
  session: AssessmentSession | null
  sessionKey: string | null
  sessionId: number | null
  assessmentTitle: string
  roadmapId: number | undefined
  questionsWithMapping: any[] | null
}

export function AssessmentPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  
  const [sessionState, setSessionState] = useState<SessionState>({
    session: null,
    sessionKey: null,
    sessionId: null,
    assessmentTitle: '',
    roadmapId: undefined,
    questionsWithMapping: null,
  })
  
  const [reviewModeState, setReviewModeState] = useState<ReviewModeState>({
    isReviewMode: false,
    reviewData: null,
    timeTaken: 0,
    timeTakenFromResultPage: undefined,
  })
  
  const [loading, setLoading] = useState(true)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set())
  
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const timerStartedRef = useRef<boolean>(false)
  const loadingRef = useRef<boolean>(false)
  const sessionRef = useRef<AssessmentSession | null>(null)

  const { session, sessionKey, sessionId, assessmentTitle, roadmapId, questionsWithMapping } = sessionState
  const { isReviewMode, reviewData, timeTakenFromResultPage } = reviewModeState

  const setSession = useCallback((newSession: AssessmentSession | null | ((prev: AssessmentSession | null) => AssessmentSession | null)) => {
    setSessionState(prev => {
      const nextSession = typeof newSession === 'function' ? newSession(prev.session) : newSession
      return { ...prev, session: nextSession }
    })
  }, [])

  const mapReviewQuestions = useCallback((detailsRes: any, review: any) => {
    return detailsRes.data.questions.map((q: SessionQuestionItem, i: number) => {
      const reviewItem = review.userAnswers.find((ua: any) => 
        ua.questionId === q.id || ua.questionId.toString() === q.id.toString()
      )
      
      if (!reviewItem) {
        return {
          ...mapApiQuestionToFrontend(q, i + 1),
          correctAnswer: undefined,
          explanation: undefined,
        }
      }
      
      const correctAns = extractAnswerData(reviewItem.correctAnswerJson as any)

      return {
        ...mapApiQuestionToFrontend(q, i + 1),
        correctAnswer: correctAns,
        explanation: reviewItem.explanation || undefined,
      }
    })
  }, [])


  const mapUserAnswersForReview = useCallback((review: any, detailsRes: any): AssessmentAnswer[] => {
    const mapOptionId = (optionId: number, backendOpts: any[], frontendOpts: any[]) => 
      mapOptionIdToKey(optionId, backendOpts, frontendOpts)
    return review.userAnswers.map((userAnswer: any) => {
      const userAnswerJson = userAnswer.userAnswerJson as any
      let userAns: string | string[] | undefined = undefined
      
      if (userAnswerJson) {
        if (userAnswerJson.selected_keys && Array.isArray(userAnswerJson.selected_keys) && userAnswerJson.selected_keys.length > 0) {
          userAns = userAnswerJson.selected_keys
        }
        
        if (!userAns && userAnswerJson.selectedOptionIds && Array.isArray(userAnswerJson.selectedOptionIds) && userAnswerJson.selectedOptionIds.length > 0) {
          const correspondingQuestion = findQuestionById(detailsRes.data.questions, userAnswer.questionId)
          if (correspondingQuestion?.options?.length) {
            const backendQuestion = detailsRes.backendQuestions?.find((bq: any) => 
              bq.id === userAnswer.questionId || bq.id.toString() === userAnswer.questionId.toString()
            )
            
            if (backendQuestion?.options?.length && correspondingQuestion.options) {
              userAns = userAnswerJson.selectedOptionIds.map((optionId: number) => 
                mapOptionId(optionId, backendQuestion.options, correspondingQuestion.options!)
              )
            }
          }
        }
        
        if (!userAns && userAnswerJson.selected_key !== undefined && userAnswerJson.selected_key !== null && String(userAnswerJson.selected_key) !== 'null' && String(userAnswerJson.selected_key).trim() !== '') {
          userAns = String(userAnswerJson.selected_key)
        }
        
        if (!userAns && userAnswerJson.selectedOptionId !== undefined && userAnswerJson.selectedOptionId !== null) {
          const correspondingQuestion = findQuestionById(detailsRes.data.questions, userAnswer.questionId)
          if (correspondingQuestion?.options?.length) {
            const backendQuestion = detailsRes.backendQuestions?.find((bq: any) => 
              bq.id === userAnswer.questionId || bq.id.toString() === userAnswer.questionId.toString()
            )
            if (backendQuestion?.options?.length && correspondingQuestion.options) {
              userAns = mapOptionId(userAnswerJson.selectedOptionId, backendQuestion.options, correspondingQuestion.options)
            }
          }
        }
        
        if (!userAns && userAnswerJson.text !== undefined && userAnswerJson.text !== null && String(userAnswerJson.text).trim() !== '') {
          userAns = String(userAnswerJson.text)
        }
      }
      
      const correspondingQuestion = findQuestionById(detailsRes.data.questions, userAnswer.questionId)
      
      let defaultAnswer: string | string[] = ''
      if (correspondingQuestion?.question_type?.toLowerCase() === 'multiple_choice') {
        defaultAnswer = []
      }
      
      return {
        questionId: userAnswer.questionId.toString(),
        answer: userAns !== undefined ? userAns : defaultAnswer,
        isCorrect: userAnswer.isCorrectCalculated,
      }
    })
  }, [mapOptionIdToKey])

  const loadReviewModeData = useCallback(async (reviewSessionId: number, roadmapIdFromState: number, timeTakenFromState?: number) => {
    if (timeTakenFromState !== undefined && timeTakenFromState !== null) {
      setReviewModeState(prev => ({ ...prev, timeTakenFromResultPage: timeTakenFromState }))
    }
    
    setSessionState(prev => ({ ...prev, roadmapId: roadmapIdFromState }))
    setReviewModeState(prev => ({ ...prev, isReviewMode: true }))
    
    const tempReviewRes = await getSessionHistoryDetail(roadmapIdFromState, reviewSessionId)
    if (!tempReviewRes.success || !tempReviewRes.data) throw new Error('Failed to load review data')
    
    const detailsRes = await getSessionDetails(roadmapIdFromState, reviewSessionId, tempReviewRes.data.assessmentName)
    if (!detailsRes.success || !detailsRes.data) throw new Error('Failed to load question details')
    
    const backendQuestions = detailsRes.backendQuestions
    if (!backendQuestions) throw new Error('Backend questions not available for mapping')
    
    const reviewRes = await getSessionHistoryDetail(roadmapIdFromState, reviewSessionId, backendQuestions)
    if (!reviewRes.success || !reviewRes.data) throw new Error('Failed to load review data')
    
    const review = reviewRes.data
    setReviewModeState(prev => ({ ...prev, reviewData: review, timeTaken: review.timeTaken }))
    
    const titleToSet = review.assessmentName || tempReviewRes.data.assessmentName || detailsRes.data.assessment_title || ''
    setSessionState(prev => ({ ...prev, assessmentTitle: titleToSet }))

    const questions = mapReviewQuestions(detailsRes, review)
    const answers = mapUserAnswersForReview(review, detailsRes)

    setSession({
      assessmentId: review.assessmentId,
      questions,
      answers,
      startTime: new Date(review.startedAt),
      endTime: new Date(review.submittedAt),
      timeRemaining: 0,
      currentQuestionIndex: 0,
    })
  }, [mapReviewQuestions, mapUserAnswersForReview, setSession])

  const loadNormalModeData = useCallback(async (assessmentId: number, roadmapIdFromState: number) => {
    setReviewModeState(prev => ({ ...prev, isReviewMode: false }))
    setSessionState(prev => ({ ...prev, roadmapId: roadmapIdFromState }))
    
    const startRes = await startSession(roadmapIdFromState, { assessment_id: assessmentId })
    if (!startRes.success || !startRes.data) throw new Error('Failed start')
    
    const { id: sessionIdFromResponse, session_key, time_limit_minutes, started_at, remaining_seconds, assessment_name } = startRes.data
    
    setSessionState(prev => ({ ...prev, sessionKey: session_key, sessionId: sessionIdFromResponse }))

    const detailsRes = await getSessionDetails(roadmapIdFromState, sessionIdFromResponse)
    if (!detailsRes.success || !detailsRes.data) throw new Error('Failed details')
    
    const titleToSet = assessment_name || detailsRes.data.assessment_title || ''
    setSessionState(prev => ({ ...prev, assessmentTitle: titleToSet }))

    if ('questionsWithMapping' in detailsRes && detailsRes.questionsWithMapping) {
      setSessionState(prev => ({ ...prev, questionsWithMapping: detailsRes.questionsWithMapping ?? null }))
    }

    const questions = detailsRes.data.questions.map((q, i) => mapApiQuestionToFrontend(q, i + 1))
    const answers = detailsRes.data.questions.map(q => {
      const ans = parseUserAnswer(q.user_answer_json as any)
      return ans ? { questionId: q.id.toString(), answer: ans } : null
    }).filter((a): a is AssessmentAnswer => a !== null)

    const startTime = new Date(started_at)
    const remaining = remaining_seconds !== undefined && remaining_seconds >= 0 
      ? remaining_seconds 
      : Math.max(0, (time_limit_minutes * 60) - Math.floor((Date.now() - startTime.getTime()) / 1000))

    setSession({ assessmentId, questions, answers, startTime, timeRemaining: remaining, currentQuestionIndex: 0 })
    setTimeRemaining(remaining)
  }, [setSession])

  useEffect(() => {
    const loadAssessment = async () => {
      if (!id) { navigate(ROUTES.USER.DASHBOARD); return }
      if (loadingRef.current) return
      
      loadingRef.current = true
      setLoading(true)
      
      try {
        const state = location.state as { sessionId?: number; reviewMode?: boolean; roadmapId?: number; timeTaken?: number } | null
        const reviewSessionId = state?.sessionId
        const roadmapIdFromState = state?.roadmapId
        const timeTakenFromState = state?.timeTaken

        if (reviewSessionId && roadmapIdFromState) {
          await loadReviewModeData(reviewSessionId, roadmapIdFromState, timeTakenFromState)
        } else {
          if (!roadmapIdFromState) throw new Error('Roadmap ID is required.')
          const assessmentId = parseInt(id, 10)
          await loadNormalModeData(assessmentId, roadmapIdFromState)
        }
      } catch (err) { 
        setError(err instanceof Error ? err.message : 'Lỗi tải trang') 
      } finally { 
        setLoading(false)
        loadingRef.current = false 
      }
    }
    loadAssessment()
  }, [id, navigate, location, loadReviewModeData, loadNormalModeData])

  const allQuestionsDone = useMemo(() => {
    if (!session || session.answers.length !== session.questions.length) return false
    return session.questions.every(q => {
      const a = session.answers.find(ans => ans.questionId === q.id)
      if (!a) return false
      return !isAnswerEmpty(a.answer)
    })
  }, [session])

  const currentQuestion = session?.questions[session.currentQuestionIndex]
  const currentAnswer = currentQuestion ? findAnswerByQuestionId(session?.answers || [], currentQuestion.id) : undefined
  
  const correctAnswer = useMemo(() => {
    if (currentQuestion?.correctAnswer) {
      return currentQuestion.correctAnswer
    }
    
    if (isReviewMode && reviewData && currentQuestion) {
      const reviewItem = reviewData.userAnswers.find(ua => 
        ua.questionId === parseInt(currentQuestion.id, 10) || 
        ua.questionId.toString() === currentQuestion.id.toString()
      )
      
      if (reviewItem?.correctAnswerJson) {
        return extractAnswerData(reviewItem.correctAnswerJson as any)
      }
    }
    return undefined
  }, [currentQuestion, reviewData, isReviewMode])

  const progress = session ? Math.round((session.answers.length / session.questions.length) * 100) : 0

  const handleSubmit = useCallback(() => {
    if (!session || !allQuestionsDone) return
    setShowSubmitModal(true)
  }, [session, allQuestionsDone])

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  const confirmSubmit = useCallback(async (isAutoSubmit: boolean = false) => {
    const currentSession = isAutoSubmit ? sessionRef.current : session
    if (!currentSession || !sessionKey || !sessionId || !roadmapId) {
      if (!isAutoSubmit) alert('Thiếu thông tin cần thiết để nộp bài.')
      return
    }
    setSubmitting(true)
    try {
      const timeTakenCalc = Math.floor((Date.now() - currentSession.startTime.getTime()) / 1000)
      const answerMap = new Map<string, AssessmentAnswer>()
      currentSession.answers.forEach(a => answerMap.set(a.questionId, a))
      
      const submitAnswers = currentSession.questions.map(q => {
        const answer = answerMap.get(q.id)
        let ua: any = { type: q.type }
        
        if (answer) {
          if (q.type === 'multiple_choice') ua.selected_keys = answer.answer
          else if (['single_choice', 'true_false'].includes(q.type)) ua.selected_key = answer.answer
          else ua.text = answer.answer
        } else {
          if (q.type === 'multiple_choice') ua.selected_keys = []
          else if (['single_choice', 'true_false'].includes(q.type)) ua.selected_key = ''
          else ua.text = ''
        }
        return { question_id: parseInt(q.id, 10), user_answer: ua }
      })

      if (!questionsWithMapping || questionsWithMapping.length === 0) throw new Error('Không tìm thấy thông tin câu hỏi.')
      
      const res = await submitAssessment(roadmapId, sessionId, sessionKey, { time_taken: timeTakenCalc, answers: submitAnswers }, questionsWithMapping)
      
      if (!res.success || !res.data) throw new Error(res.message || 'Failed to submit')
      
      let finalTimeTaken = res.data.time_taken || 0
      if (finalTimeTaken === 0 && res.data.submitted_at && currentSession.startTime) {
        finalTimeTaken = Math.floor((new Date(res.data.submitted_at).getTime() - currentSession.startTime.getTime()) / 1000)
      }
      if (finalTimeTaken === 0) finalTimeTaken = timeTakenCalc
      
      const resultData = {
        sessionId: res.data.session_id,
        submittedAt: res.data.submitted_at,
        timeTaken: finalTimeTaken,
        status: res.data.status,
        finalScore: res.data.final_result?.final_score ?? 0,
        maxScore: res.data.final_result?.max_score ?? 0,
        assessmentId: currentSession.assessmentId,
        passingScore: undefined,
        roadmapId: roadmapId,
      }
      
      setShowSubmitModal(false)
      navigate(ROUTES.USER.ASSESSMENT_RESULT.replace(':id', currentSession.assessmentId.toString()), {
        state: { resultData, assessmentTitle, roadmapId },
      })
    } catch (err: any) {
      if (!isAutoSubmit) alert(err.message || 'Lỗi nộp bài!')
      setShowSubmitModal(false)
    } finally { setSubmitting(false) }
  }, [session, sessionKey, sessionId, roadmapId, questionsWithMapping, assessmentTitle, navigate])

  useEffect(() => {
    if (!session || isReviewMode) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
      timerStartedRef.current = false
      return
    }
    
    const initialTime = session.timeRemaining || timeRemaining
    if (initialTime > 0 && !timerStartedRef.current) {
      timerStartedRef.current = true
      setTimeRemaining(initialTime)
      
      timerIntervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) { 
            if (timerIntervalRef.current) {
              clearInterval(timerIntervalRef.current)
              timerIntervalRef.current = null
            }
            timerStartedRef.current = false
            setTimeout(() => confirmSubmit(true), 0)
            return 0 
          }
          return prev - 1
        })
      }, 1000)
    }
  }, [session?.timeRemaining, isReviewMode, confirmSubmit])
    
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
      timerStartedRef.current = false
    }
  }, [isReviewMode])

  const handleAnswerChange = useCallback((questionId: string, value: string | string[]) => {
    if (!session) return
    setSession(prev => {
      if (!prev) return prev
      const isEmpty = isAnswerEmpty(value)
      const idx = prev.answers.findIndex(a => a.questionId === questionId)
      let newAns = [...prev.answers]
      if (isEmpty && idx >= 0) {
        newAns = newAns.filter(a => a.questionId !== questionId)
      } else if (!isEmpty) {
        if (idx >= 0) newAns[idx] = { questionId, answer: value }
        else newAns.push({ questionId, answer: value })
      }
      return { ...prev, answers: newAns }
    })
  }, [session, setSession])

  const toggleFlag = useCallback((questionId: string) => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev)
      if (newSet.has(questionId)) {
        newSet.delete(questionId)
      } else {
        newSet.add(questionId)
      }
      return newSet
    })
  }, [])

  const handleNav = (idx: number) => session && setSession({ ...session, currentQuestionIndex: idx })
  const handleNext = () => session && session.currentQuestionIndex < session.questions.length - 1 && handleNav(session.currentQuestionIndex + 1)
  const handlePrev = () => session && session.currentQuestionIndex > 0 && handleNav(session.currentQuestionIndex - 1)

  const handleBackToResult = useCallback(() => {
    if (!reviewData) {
      navigate(ROUTES.USER.DASHBOARD)
      return
    }
    
    const finalTimeTaken = timeTakenFromResultPage !== undefined && timeTakenFromResultPage !== null 
      ? timeTakenFromResultPage 
      : (reviewData.timeTaken || 0)
    
    const resultDataToPass = {
      sessionId: reviewData.sessionId,
      submittedAt: reviewData.submittedAt,
      timeTaken: finalTimeTaken,
      status: reviewData.status,
      finalScore: reviewData.finalScore ?? 0,
      maxScore: reviewData.maxScore ?? 0,
      assessmentId: reviewData.assessmentId,
      passingScore: undefined,
      roadmapId: roadmapId,
    }
    
    try {
      sessionStorage.setItem('assessment_result_data', JSON.stringify({
        resultData: resultDataToPass,
        assessmentTitle: reviewData.assessmentName,
        roadmapId: roadmapId,
        timestamp: Date.now()
      }))
    } catch {
      // Ignore storage error
    }
    
    navigate(ROUTES.USER.ASSESSMENT_RESULT.replace(':id', reviewData.assessmentId.toString()), {
      state: { resultData: resultDataToPass, assessmentTitle: reviewData.assessmentName, roadmapId: roadmapId },
    })
  }, [reviewData, timeTakenFromResultPage, roadmapId, navigate])

  if (loading) return <div className="assessment-page-loading">Loading...</div>
  if (error) return <div className="assessment-page-error"><Alert message="Lỗi" description={error} type="error" /></div>
  if (!session || !currentQuestion) return <div className="assessment-page-loading">Đang tải...</div>

  return (
    <div className="assessment-page">
      <AssessmentHeader 
        title={assessmentTitle} 
        timeRemaining={timeRemaining} 
        isReviewMode={isReviewMode} 
      />
      <div className="assessment-page-progress">
        <Progress percent={progress} showInfo={false} strokeColor="#3b82f6" />
      </div>

      <div className="assessment-page-content">
        <QuestionSection
          question={currentQuestion}
          answer={currentAnswer}
          correctAnswer={correctAnswer}
          isReviewMode={isReviewMode}
          isFlagged={flaggedQuestions.has(currentQuestion.id)}
          onAnswerChange={handleAnswerChange}
          onToggleFlag={toggleFlag}
          currentIndex={session.currentQuestionIndex}
          totalQuestions={session.questions.length}
          onPrev={handlePrev}
          onNext={handleNext}
        />

        <QuestionSidebar
          questions={session.questions}
          answers={session.answers}
          currentIndex={session.currentQuestionIndex}
          flaggedQuestions={flaggedQuestions}
          isReviewMode={isReviewMode}
          allQuestionsDone={allQuestionsDone}
          onNavigate={handleNav}
          onSubmit={handleSubmit}
          onBackToResult={handleBackToResult}
        />
      </div>

      <Modal
        title={<div className="assessment-submit-modal-title">Xác nhận nộp bài</div>}
        open={showSubmitModal} 
        zIndex={99999}
        onOk={() => new Promise<void>(async (resolve, reject) => {
          if (submitting) { reject(new Error('Processing')); return }
          try { await confirmSubmit(); resolve() } catch (e) { reject(e) }
        })}
        onCancel={() => !submitting && setShowSubmitModal(false)}
        okText="Đồng ý nộp" 
        cancelText="Hủy" 
        confirmLoading={submitting} 
        width={500} 
        centered 
        className="assessment-submit-modal"
      >
        <div className="assessment-submit-modal-content">
          <ExclamationCircleOutlined className="assessment-submit-modal-icon" style={{fontSize: 32, color: '#f59e0b', display: 'block', margin: '0 auto 10px'}} />
          <div style={{textAlign: 'center'}}>
            <p className="assessment-submit-modal-message" style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>
              Bạn có chắc chắn muốn nộp bài? Sau khi nộp, <strong>bạn sẽ không thể chỉnh sửa câu trả lời nữa</strong>.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}

interface AssessmentHeaderProps {
  title: string
  timeRemaining: number
  isReviewMode: boolean
}

function AssessmentHeader({ title, timeRemaining, isReviewMode }: AssessmentHeaderProps) {
  return (
    <div className="assessment-page-header">
      <div className="assessment-page-header-left">
        <h1 className="assessment-page-title">{title}</h1>
      </div>
      {!isReviewMode && (
        <div className={`assessment-page-timer-display ${timeRemaining < 300 ? 'warning' : ''}`}>
          {formatTime(timeRemaining)}
        </div>
      )}
    </div>
  )
}

interface QuestionSectionProps {
  question: AssessmentQuestion
  answer: AssessmentAnswer | undefined
  correctAnswer: string | string[] | undefined
  isReviewMode: boolean
  isFlagged: boolean
  onAnswerChange: (questionId: string, value: string | string[]) => void
  onToggleFlag: (questionId: string) => void
  currentIndex: number
  totalQuestions: number
  onPrev: () => void
  onNext: () => void
}

function QuestionSection({
  question,
  answer,
  correctAnswer,
  isReviewMode,
  isFlagged,
  onAnswerChange,
  onToggleFlag,
  currentIndex,
  totalQuestions,
  onPrev,
  onNext,
}: QuestionSectionProps) {
  return (
    <div className="assessment-page-question-section">
      <div className="assessment-page-question-header">
        <div className="assessment-page-question-info">
          <span className="assessment-page-question-number">Câu {question.questionNumber}</span>
          <span className="assessment-page-question-points">({question.points} điểm)</span>
        </div>
        {!isReviewMode && (
          <button 
            type="button"
            className={`assessment-flag-btn ${isFlagged ? 'flagged' : ''}`}
            onClick={() => onToggleFlag(question.id)}
            title={isFlagged ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại'}
          >
            {isFlagged ? <FlagFilled /> : <FlagOutlined />}
          </button>
        )}
      </div>
      <div className="assessment-page-question-text">{question.question}</div>
      
      <div className="assessment-page-answer-section">
        <AnswerOptions
          question={question}
          answer={answer}
          correctAnswer={correctAnswer}
          isReviewMode={isReviewMode}
          onAnswerChange={onAnswerChange}
        />
        
        {isReviewMode && question.explanation && (
          <ExplanationBox explanation={question.explanation} />
        )}
      </div>
      
      <div className="assessment-page-question-navigation">
        <Button className="assessment-nav-btn" onClick={onPrev} disabled={currentIndex === 0} size="large">← Câu trước</Button>
        <div className="assessment-page-question-counter">{currentIndex + 1}/{totalQuestions}</div>
        <Button className="assessment-nav-btn" onClick={onNext} disabled={currentIndex === totalQuestions - 1} size="large">Câu sau →</Button>
      </div>
    </div>
  )
}

interface AnswerOptionsProps {
  question: AssessmentQuestion
  answer: AssessmentAnswer | undefined
  correctAnswer: string | string[] | undefined
  isReviewMode: boolean
  onAnswerChange: (questionId: string, value: string | string[]) => void
}

function AnswerOptions({ question, answer, correctAnswer, isReviewMode, onAnswerChange }: AnswerOptionsProps) {
  if (['single_choice', 'true_false'].includes(question.type)) {
    return (
      <SingleChoiceOptions
        question={question}
        answer={answer}
        correctAnswer={correctAnswer}
        isReviewMode={isReviewMode}
        onAnswerChange={onAnswerChange}
      />
    )
  }

  if (question.type === 'multiple_choice') {
    return (
      <MultipleChoiceOptions
        question={question}
        answer={answer}
        correctAnswer={correctAnswer}
        isReviewMode={isReviewMode}
        onAnswerChange={onAnswerChange}
      />
    )
  }

  if (question.type === 'fill_blank' || question.type === 'essay') {
    return (
      <TextAnswerInput
        question={question}
        answer={answer}
        isReviewMode={isReviewMode}
        onAnswerChange={onAnswerChange}
      />
    )
  }

  return null
}

function SingleChoiceOptions({ question, answer, correctAnswer, isReviewMode, onAnswerChange }: AnswerOptionsProps) {
  return (
    <Radio.Group 
      value={answer?.answer ? String(answer.answer) : undefined} 
      onChange={e => !isReviewMode && onAnswerChange(question.id, e.target.value)} 
      disabled={isReviewMode}
    >
      <Space direction="vertical" style={{width:'100%'}}>
        {question.options?.map(o => {
          const currentAnsStr = answer?.answer ? String(answer.answer).trim() : ''
          const correctAnsStr = correctAnswer ? String(correctAnswer).trim() : ''
          const optIdStr = String(o.id).trim()

          const isUserSelected = currentAnsStr === optIdStr
          let isCorrectOption = false
          if (correctAnsStr) {
            isCorrectOption = correctAnsStr === optIdStr
          } else if (answer?.isCorrect === true && isUserSelected) {
            isCorrectOption = true
          }
          
          let optionClass = 'assessment-radio-option'
          if (isReviewMode) {
            if (isCorrectOption) optionClass += ' review-correct'
            if (isUserSelected && !isCorrectOption) optionClass += ' review-incorrect'
          }

          return (
            <Radio key={o.id} value={o.id} className={optionClass}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span>{o.text}</span>
                {isReviewMode && (
                  <span style={{ marginLeft: 10 }}>
                    {isCorrectOption && <CheckCircleOutlined style={{ color: '#10b981', fontSize: '1.2rem' }} />}
                    {isUserSelected && !isCorrectOption && <CloseCircleOutlined style={{ color: '#ef4444', fontSize: '1.2rem' }} />}
                  </span>
                )}
              </div>
            </Radio>
          )
        })}
      </Space>
    </Radio.Group>
  )
}

function MultipleChoiceOptions({ question, answer, correctAnswer, isReviewMode, onAnswerChange }: AnswerOptionsProps) {
  const getSelectedValues = (): string[] => {
    if (!answer?.answer) return []
    const answerValue = answer.answer
    if (Array.isArray(answerValue)) return answerValue.map(String).map(s => s.trim()).filter(Boolean)
    const singleValue = String(answerValue).trim()
    return singleValue ? [singleValue] : []
  }

  const userAnsArr = (() => {
    if (!answer?.answer) return []
    const answerValue = answer.answer
    if (Array.isArray(answerValue)) {
      return normalizeArrayToLowercase(answerValue)
    }
    const singleValue = normalizeToLowercase(answerValue)
    return singleValue ? [singleValue] : []
  })()
  
  const correctAnsArr = (() => {
    if (!correctAnswer) return []
    if (Array.isArray(correctAnswer)) {
      return normalizeArrayToLowercase(correctAnswer)
    }
    const singleValue = normalizeToLowercase(correctAnswer)
    return singleValue ? [singleValue] : []
  })()

  return (
    <Checkbox.Group 
      value={getSelectedValues()}
      onChange={v => !isReviewMode && onAnswerChange(question.id, v as string[])} 
      disabled={isReviewMode}
    >
      <Space direction="vertical" style={{width:'100%'}}>
        {question.options?.map(o => {
          const optKey = normalizeToLowercase(o.id)
          
          const isUserSelected = userAnsArr.includes(optKey)
          const isCorrectOption = correctAnsArr.includes(optKey)
          const isUserSelectedButWrong = isUserSelected && !isCorrectOption

          let optionClass = 'assessment-checkbox-option'
          if (isReviewMode) {
            if (isCorrectOption) {
              optionClass += ' review-correct'
            } else if (isUserSelectedButWrong) {
              optionClass += ' review-incorrect'
            }
          }

          return (
            <Checkbox key={o.id} value={o.id} className={optionClass} checked={isUserSelected || undefined}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span>{o.text}</span>
                {isReviewMode && (
                  <span style={{ marginLeft: 10 }}>
                    {isCorrectOption && <CheckCircleOutlined style={{ color: '#10b981', fontSize: '1.2rem' }} />}
                    {isUserSelectedButWrong && <CloseCircleOutlined style={{ color: '#ef4444', fontSize: '1.2rem' }} />}
                  </span>
                )}
              </div>
            </Checkbox>
          )
        })}
      </Space>
    </Checkbox.Group>
  )
}

interface ExplanationBoxProps {
  explanation: string
}

function ExplanationBox({ explanation }: ExplanationBoxProps) {
  return (
    <div className="assessment-explanation-box">
      <Text strong className="assessment-explanation-title">💡 Giải thích chi tiết</Text>
      <div className="assessment-explanation-content">{explanation}</div>
    </div>
  )
}

function TextAnswerInput({ question, answer, isReviewMode, onAnswerChange }: Omit<AnswerOptionsProps, 'correctAnswer'>) {
  const value = (answer?.answer as string) || ''
  
  if (question.type === 'fill_blank') {
    return (
      <Input 
        value={value} 
        onChange={e => !isReviewMode && onAnswerChange(question.id, e.target.value)} 
        className="assessment-fill-blank-input" 
        placeholder="Nhập câu trả lời..." 
        disabled={isReviewMode}
      />
    )
  }
  
  return (
    <TextArea 
      value={value} 
      onChange={e => !isReviewMode && onAnswerChange(question.id, e.target.value)} 
      rows={6} 
      className="assessment-essay-textarea" 
      placeholder="Nhập câu trả lời..." 
      disabled={isReviewMode}
    />
  )
}

interface QuestionNavigationButtonProps {
  question: AssessmentQuestion
  index: number
  isActive: boolean
  isFlagged: boolean
  isAnswered: boolean
  isCorrect?: boolean
  isReviewMode: boolean
  onNavigate: (idx: number) => void
}

function QuestionNavigationButton({
  question,
  index,
  isActive,
  isFlagged,
  isAnswered,
  isCorrect,
  isReviewMode,
  onNavigate,
}: QuestionNavigationButtonProps) {
  let btnClass = 'assessment-page-question-nav-btn'
  
  if (isReviewMode) {
    if (isCorrect === true) btnClass += ' review-correct-btn'
    else if (isCorrect === false) btnClass += ' review-incorrect-btn'
  } else {
    if (isFlagged) btnClass += ' flagged'
    if (isAnswered) btnClass += ' answered'
  }
  if (isActive) btnClass += ' active'
  
  return (
    <button className={btnClass} onClick={() => onNavigate(index)}>
      {isFlagged && !isReviewMode && <FlagFilled className="question-flag-icon" />}
      <span>{question.questionNumber}</span>
    </button>
  )
}

interface QuestionSidebarProps {
  questions: AssessmentQuestion[]
  answers: AssessmentAnswer[]
  currentIndex: number
  flaggedQuestions: Set<string>
  isReviewMode: boolean
  allQuestionsDone: boolean
  onNavigate: (idx: number) => void
  onSubmit: () => void
  onBackToResult: () => void
}

function QuestionSidebar({
  questions,
  answers,
  currentIndex,
  flaggedQuestions,
  isReviewMode,
  allQuestionsDone,
  onNavigate,
  onSubmit,
  onBackToResult,
}: QuestionSidebarProps) {
  return (
    <div className="assessment-page-sidebar">
      <div className="assessment-page-question-grid">
        {questions.map((q, idx) => {
          const questionAnswer = answers.find(a => 
            a.questionId === q.id || a.questionId.toString() === q.id.toString() || parseInt(a.questionId, 10) === parseInt(q.id, 10)
          )
          
          return (
            <QuestionNavigationButton
              key={q.id}
              question={q}
              index={idx}
              isActive={idx === currentIndex}
              isFlagged={flaggedQuestions.has(q.id)}
              isAnswered={!!questionAnswer}
              isCorrect={questionAnswer?.isCorrect}
              isReviewMode={isReviewMode}
              onNavigate={onNavigate}
            />
          )
        })}
      </div>
      
      <div className="assessment-page-sidebar-submit">
        {isReviewMode ? (
          <button 
            type="button" 
            className="assessment-submit-btn assessment-submit-btn-review" 
            onClick={onBackToResult}
          >
            Về trang kết quả
          </button>
        ) : (
          <button 
            type="button" 
            className="assessment-submit-btn" 
            onClick={onSubmit} 
            disabled={!allQuestionsDone} 
            title={!allQuestionsDone ? 'Vui lòng hoàn thành tất cả câu hỏi' : 'Nộp bài'}
          >
            Nộp bài
          </button>
        )}
      </div>
    </div>
  )
}

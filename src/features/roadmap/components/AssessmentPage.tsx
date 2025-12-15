import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Button, Progress, Modal, Radio, Checkbox, Input, Space, Alert, Typography } from 'antd'
import { ExclamationCircleOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons'
import type {
  AssessmentSession,
  AssessmentQuestion,
  AssessmentAnswer,
  QuestionType,
  SessionQuestionItem,
  SessionQuestionOption,
  SessionHistoryDetailApiResponse,
} from '../types'
import { ROUTES } from '@/shared/constants'
import { startSession, getSessionDetails, submitAssessment, getSessionHistoryDetail } from '../services/sessionApi'
import './AssessmentPage.css'

const { TextArea } = Input
const { Text } = Typography

function mapQuestionType(apiType: string): QuestionType {
  const normalizedType = apiType?.toLowerCase() || ''
  const typeMap: Record<string, QuestionType> = {
    single_choice: 'single_choice',
    multiple_choice: 'multiple_choice',
    true_false: 'true_false',
    fill_blank: 'fill_blank',
    essay: 'essay',
    coding: 'essay',
  }
  return typeMap[normalizedType] || 'single_choice'
}

function mapQuestionOptions(apiOptions?: SessionQuestionOption[]) {
  if (!apiOptions) return undefined
  return apiOptions.map((opt) => ({ id: opt.key, text: opt.text }))
}

function mapApiQuestionToFrontend(apiQuestion: SessionQuestionItem, questionNumber: number): AssessmentQuestion {
  return {
    id: apiQuestion.id.toString(),
    questionNumber,
    type: mapQuestionType(apiQuestion.question_type),
    question: apiQuestion.question_text,
    options: mapQuestionOptions(apiQuestion.options),
    points: apiQuestion.score_points,
  }
}

function parseUserAnswer(userAnswerJson: SessionQuestionItem['user_answer_json']): string | string[] | undefined {
  if (!userAnswerJson) return undefined
  if (userAnswerJson.selected_key) return userAnswerJson.selected_key
  if (userAnswerJson.selected_keys) return userAnswerJson.selected_keys
  if (userAnswerJson.text) return userAnswerJson.text
  return undefined
}


export function AssessmentPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  
  const [session, setSession] = useState<AssessmentSession | null>(null)
  const [sessionKey, setSessionKey] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [assessmentTitle, setAssessmentTitle] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const timerStartedRef = useRef<boolean>(false)
  
  // Review Mode States
  const [isReviewMode, setIsReviewMode] = useState(false)
  const [reviewData, setReviewData] = useState<SessionHistoryDetailApiResponse['data'] | null>(null)
  const [timeTaken, setTimeTaken] = useState<number>(0)
  const [roadmapId, setRoadmapId] = useState<number | undefined>(undefined)
  const [questionsWithMapping, setQuestionsWithMapping] = useState<any[] | null>(null)
  useEffect(() => {
    const loadAssessment = async () => {
      if (!id) { navigate(ROUTES.USER.DASHBOARD); return }
      setLoading(true)
      try {
        const state = location.state as { sessionId?: number; reviewMode?: boolean; roadmapId?: number } | null
        const reviewSessionId = state?.sessionId
        const roadmapIdFromState = state?.roadmapId
        
        if (roadmapIdFromState) {
          setRoadmapId(roadmapIdFromState)
        }

        if (reviewSessionId && roadmapIdFromState) {
          setIsReviewMode(true)
          
          if (!roadmapIdFromState) {
            throw new Error('Roadmap ID is required for review mode')
          }
          
          const tempReviewRes = await getSessionHistoryDetail(roadmapIdFromState, reviewSessionId)
          if (!tempReviewRes.success || !tempReviewRes.data) throw new Error('Failed to load review data')
          const assessmentId = tempReviewRes.data.assessmentId
          
          const startRes = await startSession(roadmapIdFromState, { assessment_id: assessmentId })
          if (!startRes.success || !startRes.data) throw new Error('Failed to load questions')
          
          const detailsRes = await getSessionDetails(roadmapIdFromState, startRes.data.id, tempReviewRes.data.assessmentName)
          if (!detailsRes.success || !detailsRes.data) throw new Error('Failed to load question details')
          
          const backendQuestions = detailsRes.backendQuestions
          if (!backendQuestions) {
            throw new Error('Backend questions not available for mapping')
          }
          
          const reviewRes = await getSessionHistoryDetail(roadmapIdFromState, reviewSessionId, backendQuestions)
          if (!reviewRes.success || !reviewRes.data) throw new Error('Failed to load review data')
          
          const review = reviewRes.data
          setReviewData(review)
          setAssessmentTitle(review.assessmentName)
          setTimeTaken(review.timeTaken)

          const questions = detailsRes.data.questions.map((q, i) => {
            const reviewItem = review.userAnswers.find(ua => 
              ua.questionId === q.id || 
              ua.questionId.toString() === q.id.toString()
            )
            
            if (!reviewItem) {
              console.warn(`Review item not found for question ${q.id}`)
              return {
                ...mapApiQuestionToFrontend(q, i + 1),
                correctAnswer: undefined,
                explanation: undefined,
              }
            }
            
            let correctAns: string | string[] | undefined = undefined
            if (reviewItem.correctAnswerJson) {
              if (reviewItem.correctAnswerJson.selected_key) {
                correctAns = reviewItem.correctAnswerJson.selected_key
              } else if (reviewItem.correctAnswerJson.selected_keys) {
                correctAns = reviewItem.correctAnswerJson.selected_keys
              } else if (reviewItem.correctAnswerJson.text) {
                correctAns = reviewItem.correctAnswerJson.text
              }
            }

            return {
              ...mapApiQuestionToFrontend(q, i + 1),
              correctAnswer: correctAns,
              explanation: reviewItem.explanation || undefined,
            }
          })

          const answers: AssessmentAnswer[] = review.userAnswers.map(userAnswer => {
            const userAns = parseUserAnswer(userAnswer.userAnswerJson)
            
            const correspondingQuestion = detailsRes.data.questions.find(q => 
              q.id === userAnswer.questionId || 
              q.id.toString() === userAnswer.questionId.toString()
            )
            
            let defaultAnswer: string | string[] = ''
            if (correspondingQuestion?.question_type?.toLowerCase() === 'multiple_choice') {
              defaultAnswer = []
            }
            
            if (!userAns) {
              console.warn(`No answer found for question ${userAnswer.questionId} in review mode`, {
                userAnswerJson: userAnswer.userAnswerJson,
                questionType: correspondingQuestion?.question_type
              })
            }
            
            const answer: AssessmentAnswer = {
              questionId: userAnswer.questionId.toString(),
              answer: userAns || defaultAnswer,
              isCorrect: userAnswer.isCorrectCalculated,
            }
            return answer
          })
          
          if (process.env.NODE_ENV === 'development') {
            console.log('Review Mode - Questions:', questions.map(q => ({ 
              id: q.id, 
              type: q.type,
              correctAnswer: q.correctAnswer,
              options: q.options?.map(opt => ({ id: opt.id, text: opt.text }))
            })))
            console.log('Review Mode - Answers:', answers.map(a => ({ 
              questionId: a.questionId, 
              answer: a.answer, 
              answerType: typeof a.answer,
              isArray: Array.isArray(a.answer),
              isCorrect: a.isCorrect 
            })))
            console.log('Review Mode - Review Data:', {
              userAnswers: review.userAnswers.map(ua => ({
                questionId: ua.questionId,
                userAnswerJson: ua.userAnswerJson,
                correctAnswerJson: ua.correctAnswerJson,
                isCorrect: ua.isCorrectCalculated
              }))
            })
          }

          setSession({
            assessmentId: review.assessmentId,
            questions,
            answers,
            startTime: new Date(review.startedAt),
            endTime: new Date(review.submittedAt),
            timeRemaining: 0,
            currentQuestionIndex: 0,
          })
        } else {
          setIsReviewMode(false)
          const assessmentId = parseInt(id, 10)
          
          if (!roadmapIdFromState) {
            throw new Error('Roadmap ID is required. Please navigate from roadmap view page.')
          }
          
          const startRes = await startSession(roadmapIdFromState, { assessment_id: assessmentId })
          if (!startRes.success || !startRes.data) throw new Error('Failed start')
          const { id: sessionIdFromResponse, session_key, time_limit_minutes, started_at, remaining_seconds } = startRes.data
          setSessionKey(session_key)
          setSessionId(sessionIdFromResponse)

          const detailsRes = await getSessionDetails(roadmapIdFromState, sessionIdFromResponse)
          if (!detailsRes.success || !detailsRes.data) throw new Error('Failed details')
          setAssessmentTitle(detailsRes.data.assessment_title)

          if ('questionsWithMapping' in detailsRes && detailsRes.questionsWithMapping) {
            setQuestionsWithMapping(detailsRes.questionsWithMapping)
          }

          const questions = detailsRes.data.questions.map((q, i) => mapApiQuestionToFrontend(q, i + 1))
          const answers = detailsRes.data.questions.map(q => {
            const ans = parseUserAnswer(q.user_answer_json)
            return ans ? { questionId: q.id.toString(), answer: ans } : null
          }).filter((a): a is AssessmentAnswer => a !== null)

          const startTime = new Date(started_at)
          const remaining = remaining_seconds !== undefined && remaining_seconds >= 0 
            ? remaining_seconds 
            : Math.max(0, (time_limit_minutes * 60) - Math.floor((Date.now() - startTime.getTime()) / 1000))

          setSession({ assessmentId, questions, answers, startTime, timeRemaining: remaining, currentQuestionIndex: 0 })
          setTimeRemaining(remaining)
        }
      } catch (err) { setError(err instanceof Error ? err.message : 'Lỗi tải trang') }
      finally { setLoading(false) }
    }
    loadAssessment()
  }, [id, navigate, location])

  const allQuestionsDone = useMemo(() => {
    if (!session || session.answers.length !== session.questions.length) return false
    return session.questions.every(q => {
      const a = session.answers.find(ans => ans.questionId === q.id)
      if (!a) return false
      return Array.isArray(a.answer) ? a.answer.length > 0 : !!a.answer && String(a.answer).trim() !== ''
    })
  }, [session])

  const currentQuestion = session?.questions[session.currentQuestionIndex]
  const currentAnswer = currentQuestion ? session?.answers.find(a => {
    const aId = String(a.questionId).trim()
    const qId = String(currentQuestion.id).trim()
    const directMatch = aId === qId
    const numericMatch = !isNaN(Number(aId)) && !isNaN(Number(qId)) && Number(aId) === Number(qId)
    const parsedMatch = parseInt(aId, 10) === parseInt(qId, 10)
    return directMatch || numericMatch || parsedMatch
  }) : undefined
  
  if (process.env.NODE_ENV === 'development' && isReviewMode && currentQuestion) {
    console.log('Current Answer Debug:', {
      questionId: currentQuestion.id,
      questionIdType: typeof currentQuestion.id,
      currentAnswer: currentAnswer,
      currentAnswerValue: currentAnswer?.answer,
      currentAnswerValueType: typeof currentAnswer?.answer,
      isArray: Array.isArray(currentAnswer?.answer),
      allAnswers: session?.answers.map(a => ({
        questionId: a.questionId,
        questionIdType: typeof a.questionId,
        answer: a.answer,
        answerType: typeof a.answer,
        isArray: Array.isArray(a.answer)
      })),
      questionType: currentQuestion.type,
    })
  }
  const progress = session ? Math.round((session.answers.length / session.questions.length) * 100) : 0

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmit = useCallback(() => {
    if (!session) return
    if (!allQuestionsDone) return 
    setShowSubmitModal(true)
  }, [session, allQuestionsDone])

  const confirmSubmit = useCallback(async (isAutoSubmit: boolean = false) => {
    if (!session || !sessionKey || !sessionId || !roadmapId) {
      console.error('Missing required data for submit:', { session: !!session, sessionKey: !!sessionKey, sessionId, roadmapId })
      if (!isAutoSubmit) {
        alert('Thiếu thông tin cần thiết để nộp bài. Vui lòng thử lại.')
      }
      return
    }
    setSubmitting(true)
    try {
      const timeTakenCalc = Math.floor((Date.now() - session.startTime.getTime()) / 1000)
      
      // Tạo map để dễ tìm answer theo questionId
      const answerMap = new Map<string, AssessmentAnswer>()
      session.answers.forEach(a => {
        answerMap.set(a.questionId, a)
      })
      
      // Gửi tất cả câu hỏi, kể cả câu chưa trả lời (sẽ được tính là sai)
      const submitAnswers = session.questions.map(q => {
        const answer = answerMap.get(q.id)
        let ua: any = { type: q.type }
        
        if (answer) {
          // Câu đã trả lời
          if (q.type === 'multiple_choice') ua.selected_keys = answer.answer
          else if (['single_choice', 'true_false'].includes(q.type)) ua.selected_key = answer.answer
          else ua.text = answer.answer
        } else {
          // Câu chưa trả lời - gửi đáp án rỗng (sẽ được tính là sai)
          if (q.type === 'multiple_choice') ua.selected_keys = []
          else if (['single_choice', 'true_false'].includes(q.type)) ua.selected_key = ''
          else ua.text = ''
        }
        
        return { question_id: parseInt(q.id, 10), user_answer: ua }
      })

      if (!questionsWithMapping || questionsWithMapping.length === 0) {
        throw new Error('Không tìm thấy thông tin câu hỏi. Vui lòng tải lại trang.')
      }
      
      const res = await submitAssessment(
        roadmapId,
        sessionId,
        sessionKey,
        { time_taken: timeTakenCalc, answers: submitAnswers },
        questionsWithMapping
      )
      
      if (!res.success || !res.data) {
        throw new Error(res.message || 'Failed to submit')
      }
      
      if (!res.data.final_result || res.data.final_result.final_score === undefined || res.data.final_result.max_score === undefined) {
        throw new Error('Dữ liệu phản hồi từ server không hợp lệ. Vui lòng thử lại.')
      }
      
      const resultData = {
        sessionId: res.data.session_id,
        submittedAt: res.data.submitted_at,
        timeTaken: res.data.time_taken,
        status: res.data.status,
        finalScore: res.data.final_result.final_score,
        maxScore: res.data.final_result.max_score,
        assessmentId: session.assessmentId,
        passingScore: undefined,
        roadmapId: roadmapId,
      }
      
      try {
        sessionStorage.setItem('assessment_result_data', JSON.stringify({
          resultData,
          assessmentTitle,
          roadmapId: roadmapId,
          timestamp: Date.now(),
        }))
      } catch (e) {
        console.warn('Failed to save to sessionStorage:', e)
      }
      
      setShowSubmitModal(false)
      navigate(ROUTES.USER.ASSESSMENT_RESULT.replace(':id', session.assessmentId.toString()), {
        state: { resultData, assessmentTitle, roadmapId },
      })
    } catch (err: any) {
      console.error('Error submitting assessment:', err)
      
      let errorMessage = 'Lỗi nộp bài! Vui lòng thử lại.'
      if (err instanceof Error) {
        errorMessage = err.message
      } else if (err?.response?.data?.error) {
        errorMessage = err.response.data.error
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message
      }
      
      // Chỉ hiển thị alert nếu không phải auto submit (để tránh làm phiền khi hết thời gian)
      if (!isAutoSubmit) {
        alert(errorMessage)
      }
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
      
      timerIntervalRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) { 
            // Tự động nộp bài khi hết thời gian (không mở modal)
            confirmSubmit(true) // true = auto submit (hết thời gian)
            if (timerIntervalRef.current) {
              clearInterval(timerIntervalRef.current)
              timerIntervalRef.current = null
            }
            timerStartedRef.current = false
            return 0 
          }
          return prev - 1
        })
      }, 1000)
    }
    
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
      timerStartedRef.current = false
    }
  }, [session, isReviewMode, confirmSubmit])

  const handleAnswerChange = useCallback((qId: string, val: string | string[]) => {
    if (!session) return
    setSession(prev => {
      if (!prev) return prev
      const isEmpty = Array.isArray(val) ? val.length === 0 : !val || val.trim() === ''
      const idx = prev.answers.findIndex(a => a.questionId === qId)
      let newAns = [...prev.answers]
      if (isEmpty && idx >= 0) newAns = newAns.filter(a => a.questionId !== qId)
      else if (!isEmpty) {
        if (idx >= 0) newAns[idx] = { questionId: qId, answer: val }
        else newAns.push({ questionId: qId, answer: val })
      }
      return { ...prev, answers: newAns }
    })
  }, [session])

  const handleNav = (idx: number) => session && setSession({ ...session, currentQuestionIndex: idx })
  const handleNext = () => session && session.currentQuestionIndex < session.questions.length - 1 && handleNav(session.currentQuestionIndex + 1)
  const handlePrev = () => session && session.currentQuestionIndex > 0 && handleNav(session.currentQuestionIndex - 1)

  if (loading) return <div className="assessment-page-loading">Loading...</div>
  if (error) return <div className="assessment-page-error"><Alert message="Lỗi" description={error} type="error" /></div>
  if (!session || !currentQuestion) return <div className="assessment-page-loading">Đang tải...</div>

  return (
    <div className="assessment-page">
      <div className="assessment-page-header">
        <div className="assessment-page-header-left">
          <h1 className="assessment-page-title">{assessmentTitle}</h1>
          <div className="assessment-page-info">
             Câu {session.currentQuestionIndex + 1}/{session.questions.length} • Đã làm: {session.answers.length}/{session.questions.length}
          </div>
        </div>
        {!isReviewMode ? (
          <div className={`assessment-page-timer-display ${timeRemaining < 300 ? 'warning' : ''}`}>
             ⏱️ {Math.floor(timeRemaining / 60).toString().padStart(2, '0')}:{ (timeRemaining % 60).toString().padStart(2, '0') }
          </div>
        ) : (
          <div className="assessment-page-timer-display" style={{ color: '#6b7280', borderColor: '#6b7280', backgroundColor: '#f3f4f6' }}>
            ⏱️ {formatTime(timeTaken)}
          </div>
        )}
      </div>
      <div className="assessment-page-progress"><Progress percent={progress} showInfo={false} strokeColor="#3b82f6" /></div>

      <div className="assessment-page-content">
        <div className="assessment-page-question-section">
          <div className="assessment-page-question-header">
            <span className="assessment-page-question-number">Câu {currentQuestion.questionNumber}</span>
            <span className="assessment-page-question-points">({currentQuestion.points} điểm)</span>
          </div>
          <div className="assessment-page-question-text">{currentQuestion.question}</div>
          
          <div className="assessment-page-answer-section">
            {['single_choice', 'true_false'].includes(currentQuestion.type) && (
              <>
                <Radio.Group 
                  value={currentAnswer?.answer ? String(currentAnswer.answer) : undefined} 
                  onChange={e => !isReviewMode && handleAnswerChange(currentQuestion.id, e.target.value)} 
                  disabled={isReviewMode}
                >
                  <Space direction="vertical" style={{width:'100%'}}>
                    {currentQuestion.options?.map(o => {
                      const currentAnsStr = currentAnswer?.answer ? String(currentAnswer.answer).trim() : ''
                      const correctAnsStr = currentQuestion.correctAnswer ? String(currentQuestion.correctAnswer).trim() : ''
                      const optIdStr = String(o.id).trim()

                      const isUserSelected = currentAnsStr === optIdStr
                      let isCorrectOption = false
                      if (correctAnsStr) {
                        isCorrectOption = correctAnsStr === optIdStr
                      } else if (currentAnswer?.isCorrect === true && isUserSelected) {
                        isCorrectOption = true
                      }
                      
                      let optionClass = 'assessment-radio-option'
                      if (isReviewMode) {
                        if (isCorrectOption) {
                          optionClass += ' review-correct'
                        }
                        if (isUserSelected && !isCorrectOption) {
                          optionClass += ' review-incorrect'
                        }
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
                
                {isReviewMode && currentQuestion.correctAnswer && (
                  <div className="assessment-review-correct-answer-box">
                    <div className="assessment-review-correct-answer-header">
                      <CheckCircleOutlined style={{ color: '#3b82f6', fontSize: '1.2rem', marginRight: 8 }} />
                      <Text strong style={{ color: '#3b82f6', fontSize: '1rem' }}>Đáp án</Text>
                    </div>
                    <div className="assessment-review-correct-answer-content">
                      {currentQuestion.options?.find(o => String(o.id) === String(currentQuestion.correctAnswer))?.text || String(currentQuestion.correctAnswer)}
                    </div>
                  </div>
                )}
              </>
            )}

            {currentQuestion.type === 'multiple_choice' && (
              <>
                <Checkbox.Group 
                  value={(() => {
                    if (!currentAnswer?.answer) {
                      return []
                    }
                    const answer = currentAnswer.answer
                    if (Array.isArray(answer)) {
                      return answer.map(String).map(s => s.trim()).filter(Boolean)
                    }
                    const singleValue = String(answer).trim()
                    return singleValue ? [singleValue] : []
                  })()}
                  onChange={v => !isReviewMode && handleAnswerChange(currentQuestion.id, v as string[])} 
                  disabled={isReviewMode}
                >
                  <Space direction="vertical" style={{width:'100%'}}>
                    {currentQuestion.options?.map(o => {
                      const userAnsArr = (() => {
                        if (!currentAnswer?.answer) return []
                        const answer = currentAnswer.answer
                        if (Array.isArray(answer)) {
                          return answer.map(String).map(s => s.trim()).filter(Boolean)
                        }
                        return String(answer).trim() ? [String(answer).trim()] : []
                      })()
                      const correctAnsArr = Array.isArray(currentQuestion.correctAnswer) 
                        ? currentQuestion.correctAnswer.map(String).map(s => s.trim()).filter(Boolean)
                        : []
                      const optIdStr = String(o.id).trim()

                      const isUserSelected = userAnsArr.includes(optIdStr)
                      const isCorrectOption = correctAnsArr.includes(optIdStr)

                      let optionClass = 'assessment-checkbox-option'
                      if (isReviewMode) {
                        if (isCorrectOption) {
                          optionClass += ' review-correct'
                        }
                        if (isUserSelected && !isCorrectOption) {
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
                                  {isUserSelected && !isCorrectOption && <CloseCircleOutlined style={{ color: '#ef4444', fontSize: '1.2rem' }} />}
                                </span>
                              )}
                           </div>
                        </Checkbox>
                      )
                    })}
                  </Space>
                </Checkbox.Group>
                
                {isReviewMode && currentQuestion.correctAnswer && Array.isArray(currentQuestion.correctAnswer) && (
                  <div className="assessment-review-correct-answer-box">
                    <div className="assessment-review-correct-answer-header">
                      <CheckCircleOutlined style={{ color: '#3b82f6', fontSize: '1.2rem', marginRight: 8 }} />
                      <Text strong style={{ color: '#3b82f6', fontSize: '1rem' }}>Đáp án</Text>
                    </div>
                    <div className="assessment-review-correct-answer-content">
                      {currentQuestion.correctAnswer.map(correctKey => {
                        const option = currentQuestion.options?.find(o => String(o.id) === String(correctKey))
                        return option ? (
                          <div key={correctKey} style={{ marginBottom: 4 }}>
                            • {option.text}
                          </div>
                        ) : null
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {(currentQuestion.type === 'fill_blank' || currentQuestion.type === 'essay') && (
              <>
                {currentQuestion.type === 'fill_blank' ? (
                   <Input 
                      value={currentAnswer?.answer as string || ''} 
                      onChange={e => !isReviewMode && handleAnswerChange(currentQuestion.id, e.target.value)} 
                      className="assessment-fill-blank-input" 
                      placeholder="Nhập câu trả lời..." 
                      disabled={isReviewMode}
                   />
                ) : (
                   <TextArea 
                      value={currentAnswer?.answer as string || ''} 
                      onChange={e => !isReviewMode && handleAnswerChange(currentQuestion.id, e.target.value)} 
                      rows={6} 
                      className="assessment-essay-textarea" 
                      placeholder="Nhập câu trả lời..." 
                      disabled={isReviewMode}
                   />
                )}
                
                {isReviewMode && currentQuestion.correctAnswer && (
                  <div className="assessment-review-correct-answer-box">
                    <div className="assessment-review-correct-answer-header">
                      <CheckCircleOutlined style={{ color: '#3b82f6', fontSize: '1.2rem', marginRight: 8 }} />
                      <Text strong style={{ color: '#3b82f6', fontSize: '1rem' }}>Đáp án</Text>
                    </div>
                    <div className="assessment-review-correct-answer-content">
                      {String(currentQuestion.correctAnswer)}
                    </div>
                  </div>
                )}
              </>
            )}
            
            {isReviewMode && currentQuestion.explanation && (
              <div style={{ marginTop: 20, padding: '16px', backgroundColor: '#eff6ff', borderLeft: '4px solid #3b82f6', borderRadius: 4 }}>
                <Text strong style={{ color: '#2563eb', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  💡 Giải thích chi tiết
                </Text>
                <div style={{ color: '#1e40af', lineHeight: 1.6 }}>
                  {currentQuestion.explanation}
                </div>
              </div>
            )}
          </div>
          
          <div className="assessment-page-question-navigation">
            <Button className="assessment-nav-btn" onClick={handlePrev} disabled={session.currentQuestionIndex === 0} size="large">← Câu trước</Button>
            <div className="assessment-page-question-counter">
              {session.currentQuestionIndex + 1}/{session.questions.length}
            </div>
            <Button className="assessment-nav-btn" onClick={handleNext} disabled={session.currentQuestionIndex === session.questions.length - 1} size="large">Câu sau →</Button>
          </div>
        </div>

        <div className="assessment-page-sidebar">
          <h3 className="assessment-page-sidebar-title">Danh sách câu hỏi</h3>
          <div className="assessment-page-question-grid">
            {session.questions.map((q, idx) => {
              const answer = session.answers.find(a => 
                a.questionId === q.id || 
                a.questionId.toString() === q.id.toString() ||
                parseInt(a.questionId, 10) === parseInt(q.id, 10)
              )
              const isCorrect = answer?.isCorrect
              const isAnswered = !!answer
              
              let btnClass = 'assessment-page-question-nav-btn'
              if (isReviewMode) {
                if (isCorrect === true) {
                  btnClass += ' review-correct-btn'
                } else if (isCorrect === false) {
                  btnClass += ' review-incorrect-btn'
                }
              } else {
                if (isAnswered) btnClass += ' answered'
              }
              if (idx === session.currentQuestionIndex) btnClass += ' active'
              
              return (
                <button key={q.id} className={btnClass} onClick={() => handleNav(idx)}>
                  {q.questionNumber}
                </button>
              )
            })}
          </div>
          
          <div className="assessment-page-sidebar-submit">
            {isReviewMode ? (
              <button 
                type="button" 
                className="assessment-submit-btn" 
                style={{ backgroundColor: '#6b7280', borderColor: '#6b7280' }} // Màu xám cho nút quay lại
                onClick={() => {
                  if (reviewData) {
                    const resultDataToPass = {
                      sessionId: reviewData.sessionId,
                      submittedAt: reviewData.submittedAt,
                      timeTaken: reviewData.timeTaken,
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
                        timestamp: Date.now(),
                      }))
                    } catch (e) {
                      console.warn('Failed to save to sessionStorage:', e)
                    }
                    
                    navigate(ROUTES.USER.ASSESSMENT_RESULT.replace(':id', reviewData.assessmentId.toString()), {
                      state: {
                        resultData: resultDataToPass,
                        assessmentTitle: reviewData.assessmentName,
                        roadmapId: roadmapId,
                      },
                    })
                  } else {
                    console.error('reviewData is null, cannot navigate to result page')
                    navigate(ROUTES.USER.DASHBOARD)
                  }
                }}
              >
                Về trang kết quả
              </button>
            ) : (
              <button 
                type="button" 
                className="assessment-submit-btn" 
                onClick={handleSubmit} 
                disabled={!allQuestionsDone}
                title={!allQuestionsDone ? 'Vui lòng hoàn thành tất cả câu hỏi' : 'Nộp bài'}
              >
                Nộp bài
              </button>
            )}
          </div>
        </div>
      </div>

      <Modal
        title={<div className="assessment-submit-modal-title">Xác nhận nộp bài</div>}
        open={showSubmitModal}
        zIndex={99999} // Luôn nổi lên trên cùng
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
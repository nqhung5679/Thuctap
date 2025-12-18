import { useState } from 'react'
import type React from 'react'
import { useNavigate } from 'react-router-dom'
import type { AssessmentInfo } from '../types'
import { ROUTES } from '@/shared/constants'
import './AssessmentOverviewModal.css'

interface AssessmentOverviewModalProps {
  assessment: AssessmentInfo | null
  onClose: () => void
  onStart?: () => void
  loading?: boolean
  roadmapId?: number
}

function LoadingState({ onClose }: { onClose: () => void }) {
  return (
    <ModalOverlay onClose={onClose}>
      <div className="assessment-overview-modal-content assessment-overview-modal-loading">
        <div>Đang tải thông tin bài kiểm tra...</div>
      </div>
    </ModalOverlay>
  )
}

function ErrorState({ onClose }: { onClose: () => void }) {
  return (
    <ModalOverlay onClose={onClose}>
      <div className="assessment-overview-modal-content assessment-overview-modal-error">
        <h3>Không thể tải thông tin bài kiểm tra</h3>
        <p>Vui lòng thử lại sau hoặc liên hệ hỗ trợ nếu vấn đề vẫn tiếp tục.</p>
        <button onClick={onClose}>Đóng</button>
      </div>
    </ModalOverlay>
  )
}

function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} phút`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours} giờ ${mins} phút` : `${hours} giờ`
}

function formatNoteWithPeriod(note: string): string {
  return note.endsWith('.') ? note : `${note}.`
}

interface ModalOverlayProps {
  onClose: () => void
  children: React.ReactNode
}

function ModalOverlay({ onClose, children }: ModalOverlayProps) {
  return (
    <div className="assessment-overview-modal-overlay" onClick={onClose}>
      <div className="assessment-overview-modal" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

interface MetadataSectionProps {
  assessment: AssessmentInfo
}

function MetadataSection({ assessment }: MetadataSectionProps) {
  return (
    <div className="assessment-overview-section">
      <h3 className="assessment-overview-section-title">Thông tin bài thi</h3>
      <div className="assessment-overview-metadata">
        {assessment.type && (
          <div className="assessment-overview-metadata-item">
            <span className="assessment-overview-metadata-label">Loại bài kiểm tra:</span>
            <span className="assessment-overview-metadata-value">{assessment.type}</span>
          </div>
        )}
        <div className="assessment-overview-metadata-item">
          <span className="assessment-overview-metadata-label">Thời gian làm bài:</span>
          <span className="assessment-overview-metadata-value">
            {formatDuration(assessment.metadata.duration)}
          </span>
        </div>
        <div className="assessment-overview-metadata-item">
          <span className="assessment-overview-metadata-label">Số lượng câu hỏi:</span>
          <span className="assessment-overview-metadata-value">
            {assessment.metadata.questionCount} câu
          </span>
        </div>
        {assessment.metadata.passingScore && (
          <div className="assessment-overview-metadata-item">
            <span className="assessment-overview-metadata-label">Điểm đạt:</span>
            <span className="assessment-overview-metadata-value">
              ≥ {assessment.metadata.passingScore}%
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

interface NotesSectionProps {
  notes: string[]
}

function NotesSection({ notes }: NotesSectionProps) {
  if (notes.length === 0) return null

  return (
    <div className="assessment-overview-section assessment-overview-notes">
      <h3 className="assessment-overview-section-title">Lưu ý</h3>
      <div className="assessment-overview-important-notes-compact">
        {notes.map((note, index) => (
          <div key={index} className="assessment-overview-note-item-compact">
            <span className="assessment-overview-note-bullet">•</span>
            <span className="assessment-overview-note-text-compact">{formatNoteWithPeriod(note)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

interface HistorySectionProps {
  history: AssessmentInfo['history']
}

function HistorySection({ history }: HistorySectionProps) {
  if (!history?.attemptCount || history.attemptCount <= 0) return null

  return (
    <div className="assessment-overview-section assessment-overview-history">
      <h3 className="assessment-overview-section-title">Lịch sử làm bài</h3>
      <div className="assessment-overview-history-content">
        <div className="assessment-overview-history-item">
          <span className="assessment-overview-history-label">Số lần đã làm:</span>
          <span className="assessment-overview-history-value">{history.attemptCount} lần</span>
        </div>
        {history.highestScore !== undefined && (
          <div className="assessment-overview-history-item">
            <span className="assessment-overview-history-label">Điểm cao nhất:</span>
            <span className="assessment-overview-history-value assessment-overview-history-highlight">
              {history.highestScore}%
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export function AssessmentOverviewModal({
  assessment,
  onClose,
  onStart,
  loading = false,
  roadmapId,
}: AssessmentOverviewModalProps): React.ReactElement | null {
  const [isStarting, setIsStarting] = useState(false)
  const navigate = useNavigate()

  if (loading) {
    return <LoadingState onClose={onClose} />
  }

  if (!assessment) {
    return <ErrorState onClose={onClose} />
  }

  const handleStart = () => {
    setIsStarting(true)
    setTimeout(() => {
      setIsStarting(false)
      onClose()
      onStart?.()
      navigate(ROUTES.USER.ASSESSMENT_PAGE.replace(':id', assessment.id.toString()), {
        state: { roadmapId },
      })
    }, 300)
  }

  const allNotes = assessment.importantNotes || []

  return (
    <ModalOverlay onClose={onClose}>
      <div className="assessment-overview-modal-header">
        <h2 className="assessment-overview-modal-title">{assessment.title}</h2>
        <button className="assessment-overview-modal-close" onClick={onClose}>×</button>
      </div>

      <div className="assessment-overview-modal-content">
        {assessment.description && (
          <div className="assessment-overview-section">
            <p className="assessment-overview-description">{assessment.description}</p>
          </div>
        )}

        <MetadataSection assessment={assessment} />
        <NotesSection notes={allNotes} />
        <HistorySection history={assessment.history} />
      </div>

      <div className="assessment-overview-modal-footer">
        <button
          className="assessment-overview-btn assessment-overview-btn-secondary"
          onClick={onClose}
        >
          Hủy
        </button>
        <button
          className="assessment-overview-btn assessment-overview-btn-primary"
          onClick={handleStart}
          disabled={isStarting}
        >
          {isStarting ? 'Đang tải...' : 'Bắt đầu làm bài'}
        </button>
      </div>
    </ModalOverlay>
  )
}

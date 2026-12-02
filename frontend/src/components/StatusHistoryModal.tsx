import { useEffect, useState } from 'react'
import { Clock3, X, ArrowRight } from 'lucide-react'
import api from '../api/api'
import type { ApplicationStatus } from '../types/JobApplication'

interface HistoryItem {
    id: number
    oldStatus: ApplicationStatus | null
    newStatus: ApplicationStatus
    changedAt: string
}

interface Props {
    applicationId: number
    title: string
    onClose: () => void
}

const statusNames: Record<ApplicationStatus, string> = {
    SAVED: 'Збережено',
    APPLIED: 'Відгук надіслано',
    HR_INTERVIEW: 'HR співбесіда',
    TECHNICAL_INTERVIEW: 'Технічна співбесіда',
    TEST_TASK: 'Тестове завдання',
    FINAL_INTERVIEW: 'Фінальна співбесіда',
    OFFER: 'Офер',
    HIRED: 'Працевлаштовано',
    REJECTED: 'Відмова',
    WITHDRAWN: 'Скасовано'
}

export default function StatusHistoryModal({ applicationId, title, onClose }: Props) {
    const [history, setHistory] = useState<HistoryItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true

        api.get<HistoryItem[]>(`/applications/${applicationId}/history`)
            .then(response => {
                if (active) setHistory(response.data)
            })
            .catch(() => {
                if (active) setError('Не вдалося завантажити історію.')
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => { active = false }
    }, [applicationId])

    function formatDate(date: string) {
        return new Date(date).toLocaleString('uk-UA', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        })
    }

    return (
        <div className="modal-overlay">
            <div className="modal-card history-modal" role="dialog"
                 aria-modal="true" aria-labelledby="history-title">
                <div className="modal-heading">
                    <div>
                        <h2 id="history-title">Історія статусів</h2>
                        <p>{title}</p>
                    </div>
                    <button type="button" className="icon-button" onClick={onClose} aria-label="Закрити">
                        <X size={21} />
                    </button>
                </div>

                {loading && <div className="chart-empty">Завантаження...</div>}
                {error && <div className="alert-error">{error}</div>}

                {!loading && !error && history.length === 0 && (
                    <div className="history-empty">
                        <Clock3 size={30} />
                        <p>Історія змін поки відсутня.</p>
                    </div>
                )}

                {!loading && !error && history.length > 0 && (
                    <div className="history-list">
                        {history.map(item => (
                            <div className="history-item" key={item.id}>
                                <span className="history-date">{formatDate(item.changedAt)}</span>

                                <div className="history-transition">
                                    {item.oldStatus ? (
                                        <>
                                            <span className="history-old">{statusNames[item.oldStatus]}</span>
                                            <ArrowRight size={16} />
                                        </>
                                    ) : (
                                        <span className="history-old">Створено відгук</span>
                                    )}
                                    <span className={`status-chip status-${item.newStatus.toLowerCase()}`}>
                    {statusNames[item.newStatus]}
                  </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="modal-actions">
                    <button type="button" className="btn btn-outline" onClick={onClose}>Закрити</button>
                </div>
            </div>
        </div>
    )
}

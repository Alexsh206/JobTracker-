import axios from 'axios'
import { useEffect, useState, type DragEvent } from 'react'
import { BriefcaseBusiness, RefreshCw, ExternalLink } from 'lucide-react'
import api from '../api/api'
import type { ApplicationStatus, JobApplication } from '../types/JobApplication'

const columns: { value: ApplicationStatus; label: string }[] = [
    { value: 'SAVED', label: 'Збережено' },
    { value: 'APPLIED', label: 'Відгук надіслано' },
    { value: 'HR_INTERVIEW', label: 'HR співбесіда' },
    { value: 'TECHNICAL_INTERVIEW', label: 'Технічна співбесіда' },
    { value: 'TEST_TASK', label: 'Тестове завдання' },
    { value: 'FINAL_INTERVIEW', label: 'Фінальна співбесіда' },
    { value: 'OFFER', label: 'Офер' },
    { value: 'HIRED', label: 'Працевлаштовано' },
    { value: 'REJECTED', label: 'Відмова' },
    { value: 'WITHDRAWN', label: 'Скасовано' }
]

const priorityNames = {
    LOW: 'Низький',
    MEDIUM: 'Середній',
    HIGH: 'Високий'
}

export default function KanbanPage() {
    const [applications, setApplications] = useState<JobApplication[]>([])
    const [loading, setLoading] = useState(true)
    const [busyId, setBusyId] = useState<number | null>(null)
    const [error, setError] = useState('')
    const [dragOver, setDragOver] = useState<ApplicationStatus | null>(null)

    async function loadApplications() {
        setLoading(true)
        setError('')

        try {
            const response = await api.get<JobApplication[]>('/applications')
            setApplications(response.data)
        } catch {
            setError('Не вдалося завантажити вакансії.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void loadApplications()
    }, [])


    async function changeStatus(id: number, status: ApplicationStatus) {
        if (busyId !== null) return

        const application = applications.find(a => a.id === id)
        if (!application || application.status === status) return

        setBusyId(id)
        setError('')

        try {
            const response = await api.patch<JobApplication>(
                `/applications/${id}/status`,
                { status }
            )

            setApplications(previous =>
                previous.map(a => a.id === id ? response.data : a)
            )
        } catch (err) {
            console.error('Kanban status update failed:', err)

            if (axios.isAxiosError(err)) {
                const statusCode = err.response?.status

                if (statusCode === 401) {
                    setError('Сеанс авторизації недійсний або завершився. Увійди знову.')
                } else if (statusCode === 403) {
                    setError('Недостатньо прав для зміни статусу.')
                } else if (statusCode === 404) {
                    setError('Вакансію не знайдено або вона недоступна.')
                } else if (statusCode === 500) {
                    setError('Помилка сервера під час збереження статусу.')
                } else {
                    setError(`Помилка запиту: ${statusCode ?? 'немає відповіді сервера'}`)
                }
            } else {
                setError('Невідома помилка при зміні статусу.')
            }
        } finally {
            setBusyId(null)
        }
    }


    function handleDragStart(event: DragEvent<HTMLElement>, id: number) {
        if (busyId !== null) {
            event.preventDefault()
            return
        }

        event.dataTransfer.setData('text/plain', String(id))
        event.dataTransfer.effectAllowed = 'move'
    }

    function handleDrop(event: DragEvent<HTMLDivElement>, status: ApplicationStatus) {
        event.preventDefault()
        setDragOver(null)

        const id = Number(event.dataTransfer.getData('text/plain'))
        if (Number.isSafeInteger(id) && id > 0) void changeStatus(id, status)
    }

    return (
        <>
            <div className="crm-heading">
                <div>
                    <div className="eyebrow">JOB PIPELINE</div>
                    <h1>Kanban-дошка</h1>
                    <p>Переміщуй вакансії між етапами пошуку роботи.</p>
                </div>

                <button className="btn btn-outline" onClick={() => void loadApplications()}>
                    <RefreshCw size={17} /> Оновити
                </button>
            </div>

            {error && <div className="alert-error">{error}</div>}

            {loading ? (
                <div className="crm-panel chart-empty">Завантаження...</div>
            ) : (
                <div className="kanban-board">
                    {columns.map(column => {
                        const items = applications.filter(a => a.status === column.value)

                        return (
                            <div
                                key={column.value}
                                className={`kanban-column ${dragOver === column.value ? 'kanban-over' : ''}`}
                                onDragOver={e => {
                                    e.preventDefault()
                                    e.dataTransfer.dropEffect = 'move'
                                    setDragOver(column.value)
                                }}
                                onDragLeave={e => {
                                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                                        setDragOver(null)
                                    }
                                }}
                                onDrop={e => handleDrop(e, column.value)}
                            >
                                <div className="kanban-column-header">
                                    <div className="kanban-column-title">
                                        <span className={`kanban-dot status-${column.value.toLowerCase()}`} />
                                        <strong>{column.label}</strong>
                                    </div>
                                    <span className="kanban-count">{items.length}</span>
                                </div>

                                <div className="kanban-cards">
                                    {items.map(application => (
                                        <article
                                            key={application.id}
                                            className={`kanban-card ${busyId === application.id ? 'kanban-busy' : ''}`}
                                            draggable={busyId === null}
                                            onDragStart={e => handleDragStart(e, application.id)}
                                        >
                                            <div className="kanban-card-top">
                                                <div className="company-avatar">
                                                    {application.company.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="kanban-company">{application.company.name}</span>
                                            </div>

                                            <strong className="kanban-job-title">{application.jobTitle}</strong>

                                            <div className="kanban-details">
                        <span>
                          {application.salaryMin != null
                              ? `${new Intl.NumberFormat('uk-UA').format(application.salaryMin)} ${application.currency || ''}`
                              : 'Зарплата не вказана'}
                        </span>

                                                {application.priority && (
                                                    <span className={`kanban-priority priority-${application.priority.toLowerCase()}`}>
                            {priorityNames[application.priority]}
                          </span>
                                                )}
                                            </div>

                                            <div className="kanban-card-footer">
                                                <select
                                                    aria-label={`Статус вакансії ${application.jobTitle}`}
                                                    value={application.status}
                                                    disabled={busyId !== null}
                                                    onChange={e => void changeStatus(
                                                        application.id, e.target.value as ApplicationStatus
                                                    )}
                                                >
                                                    {columns.map(option => (
                                                        <option key={option.value} value={option.value}>
                                                            {option.label}
                                                        </option>
                                                    ))}
                                                </select>

                                                {application.vacancyUrl &&
                                                    /^https?:\/\//i.test(application.vacancyUrl) && (
                                                        <a href={application.vacancyUrl} target="_blank"
                                                           rel="noopener noreferrer" title="Відкрити вакансію"
                                                           aria-label="Відкрити вакансію">
                                                            <ExternalLink size={17} />
                                                        </a>
                                                    )}
                                            </div>
                                        </article>
                                    ))}

                                    {items.length === 0 && (
                                        <div className="kanban-empty">
                                            <BriefcaseBusiness size={21} />
                                            <span>Немає вакансій</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </>
    )
}

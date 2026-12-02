import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
    BriefcaseBusiness, Activity, CalendarDays, Trophy,
    Clock3, RefreshCw, BarChart3
} from 'lucide-react'
import api from '../api/api'
import type { ApplicationStatus } from '../types/JobApplication'

interface AnalyticsData {
    totalApplications: number
    activeApplications: number
    currentInterviews: number
    offersAndHired: number
    trackedApplications: number
    averageDaysToHr: number | null
    funnel: { status: ApplicationStatus; count: number }[]
    sources: { source: string; count: number }[]
}

const stageNames: Partial<Record<ApplicationStatus, string>> = {
    APPLIED: 'Відгук надіслано',
    HR_INTERVIEW: 'HR співбесіда',
    TECHNICAL_INTERVIEW: 'Технічна співбесіда',
    TEST_TASK: 'Тестове завдання',
    FINAL_INTERVIEW: 'Фінальна співбесіда',
    OFFER: 'Офер',
    HIRED: 'Працевлаштовано'
}

const sourceNames: Record<string, string> = {
    LINKEDIN: 'LinkedIn',
    DJINNI: 'Djinni',
    WORK_UA: 'Work.ua',
    ROBOTA_UA: 'Robota.ua',
    COMPANY_WEBSITE: 'Сайт компанії',
    REFERRAL: 'Рекомендація',
    OTHER: 'Інше',
    NOT_SPECIFIED: 'Не вказано'
}

function Metric({ title, value, subtitle, icon }: {
    title: string
    value: string | number
    subtitle: string
    icon: ReactNode
}) {
    return (
        <div className="stat-card">
            <div className="stat-top">
                <span>{title}</span>
                <div className="stat-icon">{icon}</div>
            </div>
            <strong className="stat-value">{value}</strong>
            <span className="stat-caption">{subtitle}</span>
        </div>
    )
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const load = useCallback(async () => {
        setLoading(true)
        setError('')

        try {
            const response = await api.get<AnalyticsData>('/analytics/overview')
            setData(response.data)
        } catch {
            setError('Не вдалося завантажити аналітику.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void load()
    }, [load])

    const maxStage = Math.max(1, ...(data?.funnel.map(item => item.count) ?? []))
    const maxSource = Math.max(1, ...(data?.sources.map(item => item.count) ?? []))

    return (
        <>
            <div className="crm-heading">
                <div>
                    <div className="eyebrow">JOB SEARCH ANALYTICS</div>
                    <h1>Аналітика пошуку роботи</h1>
                    <p>Статистика відгуків, проходження співбесід та джерел вакансій.</p>
                </div>
                <button className="btn btn-outline" onClick={() => void load()} disabled={loading}>
                    <RefreshCw size={17} /> Оновити
                </button>
            </div>

            {error && <div className="alert-error">{error}</div>}

            {loading ? (
                <div className="crm-panel chart-empty">Завантаження аналітики...</div>
            ) : data && (
                <>
                    <div className="stats-grid">
                        <Metric title="Усього відгуків" value={data.totalApplications}
                                subtitle="За весь час" icon={<BriefcaseBusiness size={20} />} />
                        <Metric title="Активні відгуки" value={data.activeApplications}
                                subtitle="Поточні активні статуси" icon={<Activity size={20} />} />
                        <Metric title="На етапі співбесіди" value={data.currentInterviews}
                                subtitle="Поточний статус" icon={<CalendarDays size={20} />} />
                        <Metric title="Офери та найм" value={data.offersAndHired}
                                subtitle="Поточні результати" icon={<Trophy size={20} />} />
                    </div>

                    <div className="analytics-grid">
                        <section className="crm-panel">
                            <div className="panel-heading">
                                <div>
                                    <h2>Проходження етапів</h2>
                                    <p>Кількість вакансій, які побували на кожному етапі</p>
                                </div>
                                <BarChart3 size={20} color="#7775e7" />
                            </div>

                            <div className="analytics-bars">
                                {data.funnel.map(item => (
                                    <div className="analytics-bar-item" key={item.status}>
                                        <div className="analytics-bar-label">
                                            <span>{stageNames[item.status] ?? item.status}</span>
                                            <strong>{item.count}</strong>
                                        </div>
                                        <div className="analytics-bar-track">
                                            <div className="analytics-bar-fill"
                                                 style={{ width: `${item.count / maxStage * 100}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <p className="analytics-note">
                                Показники базуються на історії статусів. Етапи можуть бути
                                пропущені, тому це не обов'язково спадна послідовність.
                            </p>
                        </section>

                        <section className="crm-panel">
                            <div className="panel-heading">
                                <div>
                                    <h2>Джерела вакансій</h2>
                                    <p>Звідки ти знаходиш вакансії</p>
                                </div>
                            </div>

                            {data.sources.length === 0 ? (
                                <div className="chart-empty">Даних поки немає.</div>
                            ) : (
                                <div className="analytics-bars">
                                    {data.sources.map(item => (
                                        <div className="analytics-bar-item" key={item.source}>
                                            <div className="analytics-bar-label">
                                                <span>{sourceNames[item.source] ?? item.source}</span>
                                                <strong>{item.count}</strong>
                                            </div>
                                            <div className="analytics-bar-track">
                                                <div className="analytics-bar-fill analytics-source-fill"
                                                     style={{ width: `${item.count / maxSource * 100}%` }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="analytics-bottom">
                        <section className="crm-panel analytics-time-panel">
                            <div className="stat-icon"><Clock3 size={22} /></div>
                            <div>
                                <p>Середній час від APPLIED до HR_INTERVIEW</p>
                                <h2>{data.averageDaysToHr == null ? '—' : `${data.averageDaysToHr} дн.`}</h2>
                                <span>Розрахунок за збереженими подіями переходів</span>
                            </div>
                        </section>

                        <section className="crm-panel analytics-time-panel">
                            <div className="stat-icon"><BarChart3 size={22} /></div>
                            <div>
                                <p>Вакансій із записаною історією</p>
                                <h2>{data.trackedApplications} / {data.totalApplications}</h2>
                                <span>Раніше створені вакансії можуть не мати історії</span>
                            </div>
                        </section>
                    </div>
                </>
            )}
        </>
    )
}

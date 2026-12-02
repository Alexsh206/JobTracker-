
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import axios from 'axios'
import {
    Plus, Search, BriefcaseBusiness, Send, CalendarDays,
    Trophy, Trash2, X, ExternalLink, RefreshCw, Pencil, History
} from 'lucide-react'
import api from '../api/api'
import StatusHistoryModal from '../components/StatusHistoryModal'
import type { Company } from '../types/Company'
import type {
    JobApplication, ApplicationStatus, JobSource, WorkFormat, Priority
} from '../types/JobApplication'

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

const statusOptions = Object.entries(statusNames) as [ApplicationStatus, string][]

const sourceOptions: { value: JobSource; label: string }[] = [
    { value: 'LINKEDIN', label: 'LinkedIn' },
    { value: 'DJINNI', label: 'Djinni' },
    { value: 'WORK_UA', label: 'Work.ua' },
    { value: 'ROBOTA_UA', label: 'Robota.ua' },
    { value: 'COMPANY_WEBSITE', label: 'Сайт компанії' },
    { value: 'REFERRAL', label: 'Рекомендація' },
    { value: 'OTHER', label: 'Інше' }
]

const initialForm = {
    jobTitle: '',
    companyName: '',
    vacancyUrl: '',
    source: 'LINKEDIN' as JobSource,
    salaryMin: '',
    salaryMax: '',
    currency: 'UAH',
    workFormat: 'REMOTE' as WorkFormat,
    city: '',
    status: 'SAVED' as ApplicationStatus,
    priority: 'MEDIUM' as Priority,
    appliedAt: '',
    description: '',
    notes: ''
}

type ApplicationForm = typeof initialForm

function formatSalary(a: JobApplication) {
    const { salaryMin, salaryMax, currency } = a
    if (salaryMin == null && salaryMax == null) return 'Не вказано'

    const format = (n: number) => new Intl.NumberFormat('uk-UA').format(n)
    const range = salaryMin != null && salaryMax != null
        ? `${format(salaryMin)} – ${format(salaryMax)}`
        : salaryMin != null ? `від ${format(salaryMin)}` : `до ${format(salaryMax!)}`

    return `${range} ${currency || ''}`.trim()
}

function formatDate(date?: string | null) {
    if (!date) return '—'
    const [year, month, day] = date.slice(0, 10).split('-')
    return `${day}.${month}.${year}`
}

function statusClass(status: ApplicationStatus) {
    return `status-${status.toLowerCase()}`
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: ReactNode }) {
    return (
        <div className="stat-card">
            <div className="stat-top">
                <span>{label}</span>
                <div className="stat-icon">{icon}</div>
            </div>
            <strong className="stat-value">{value}</strong>
            <span className="stat-caption">Поточні дані</span>
        </div>
    )
}

export default function CRMPage() {
    const [applications, setApplications] = useState<JobApplication[]>([])
    const [companies, setCompanies] = useState<Company[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('ALL')
    const [modalOpen, setModalOpen] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [historyApp, setHistoryApp] = useState<JobApplication | null>(null)
    const [saving, setSaving] = useState(false)
    const [formError, setFormError] = useState('')
    const [form, setForm] = useState<ApplicationForm>({ ...initialForm })

    async function loadData() {
        setLoading(true)
        setError('')

        try {
            const [apps, comps] = await Promise.all([
                api.get<JobApplication[]>('/applications'),
                api.get<Company[]>('/companies')
            ])
            setApplications(apps.data)
            setCompanies(comps.data)
        } catch (err) {
            console.error(err)
            setError('Не вдалося завантажити дані.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void loadData()
    }, [])

    const filteredApplications = useMemo(() => applications.filter(a => {
        const query = search.trim().toLowerCase()
        const matchesSearch = a.jobTitle.toLowerCase().includes(query) ||
            a.company.name.toLowerCase().includes(query)
        return matchesSearch && (statusFilter === 'ALL' || a.status === statusFilter)
    }), [applications, search, statusFilter])

    const activeStatuses: ApplicationStatus[] = [
        'APPLIED', 'HR_INTERVIEW', 'TECHNICAL_INTERVIEW',
        'TEST_TASK', 'FINAL_INTERVIEW', 'OFFER'
    ]

    const interviewStatuses: ApplicationStatus[] = [
        'HR_INTERVIEW', 'TECHNICAL_INTERVIEW', 'FINAL_INTERVIEW'
    ]

    const activeCount = applications.filter(a => activeStatuses.includes(a.status)).length
    const interviewCount = applications.filter(a => interviewStatuses.includes(a.status)).length
    const offerCount = applications.filter(a => ['OFFER', 'HIRED'].includes(a.status)).length

    const statusCounts = statusOptions.map(([status, label]) => ({
        status, label, count: applications.filter(a => a.status === status).length
    })).filter(item => item.count > 0)

    function updateForm<K extends keyof ApplicationForm>(field: K, value: ApplicationForm[K]) {
        setForm(previous => ({ ...previous, [field]: value }))
    }

    function openCreate() {
        setEditingId(null)
        setForm({ ...initialForm })
        setFormError('')
        setModalOpen(true)
    }

    function openEdit(a: JobApplication) {
        setEditingId(a.id)
        setForm({
            jobTitle: a.jobTitle,
            companyName: a.company.name,
            vacancyUrl: a.vacancyUrl ?? '',
            source: a.source ?? 'LINKEDIN',
            salaryMin: a.salaryMin?.toString() ?? '',
            salaryMax: a.salaryMax?.toString() ?? '',
            currency: a.currency ?? 'UAH',
            workFormat: a.workFormat ?? 'REMOTE',
            city: a.city ?? '',
            status: a.status,
            priority: a.priority ?? 'MEDIUM',
            appliedAt: a.appliedAt ?? '',
            description: a.description ?? '',
            notes: a.notes ?? ''
        })
        setFormError('')
        setModalOpen(true)
    }

    function closeModal() {
        if (saving) return
        setModalOpen(false)
        setEditingId(null)
        setFormError('')
        setForm({ ...initialForm })
    }

    async function handleSave(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setFormError('')

        const company = companies.find(c =>
            c.name.trim().toLowerCase() === form.companyName.trim().toLowerCase()
        )

        if (!company) {
            setFormError('Вибери компанію з каталогу.')
            return
        }

        if (form.salaryMin && form.salaryMax && Number(form.salaryMin) > Number(form.salaryMax)) {
            setFormError('Мінімальна зарплата не може перевищувати максимальну.')
            return
        }

        const payload = {
            jobTitle: form.jobTitle.trim(),
            companyId: company.id,
            vacancyUrl: form.vacancyUrl || null,
            source: form.source,
            salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
            salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
            currency: form.currency,
            workFormat: form.workFormat,
            city: form.city || null,
            status: form.status,
            priority: form.priority,
            appliedAt: form.appliedAt || null,
            description: form.description || null,
            notes: form.notes || null
        }

        setSaving(true)

        try {
            if (editingId !== null) {
                await api.put(`/applications/${editingId}`, payload)
            } else {
                await api.post('/applications', payload)
            }

            setModalOpen(false)
            setEditingId(null)
            setForm({ ...initialForm })
            await loadData()
        } catch (err) {
            console.error(err)
            setFormError(axios.isAxiosError(err)
                ? err.response?.data?.message || 'Не вдалося зберегти вакансію.'
                : 'Помилка збереження даних.')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(a: JobApplication) {
        if (!window.confirm(`Видалити відгук "${a.jobTitle}"?`)) return

        try {
            await api.delete(`/applications/${a.id}`)
            setApplications(previous => previous.filter(item => item.id !== a.id))
        } catch (err) {
            console.error(err)
            setError('Не вдалося видалити відгук.')
        }
    }

    return (
        <>
            <div className="crm-heading">
                <div>
                    <div className="eyebrow">MY JOB SEARCH</div>
                    <h1>Огляд пошуку роботи</h1>
                    <p>Усі твої відгуки, компанії та прогрес в одному місці.</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}>
                    <Plus size={18} /> Новий відгук
                </button>
            </div>

            {error && <div className="alert-error">{error}</div>}

            <div className="stats-grid">
                <StatCard label="Усього відгуків" value={applications.length} icon={<BriefcaseBusiness size={20} />} />
                <StatCard label="Активні відгуки" value={activeCount} icon={<Send size={20} />} />
                <StatCard label="На етапі співбесіди" value={interviewCount} icon={<CalendarDays size={20} />} />
                <StatCard label="Офери / найм" value={offerCount} icon={<Trophy size={20} />} />
            </div>

            <div className="analytics-grid">
                <section className="crm-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Статуси відгуків</h2>
                            <p>Поточний розподіл вакансій за етапами</p>
                        </div>
                    </div>

                    {statusCounts.length === 0 ? (
                        <div className="chart-empty">Додай перший відгук, щоб побачити статистику.</div>
                    ) : (
                        <div className="status-chart">
                            {statusCounts.map(item => (
                                <div className="chart-row" key={item.status}>
                                    <span className="chart-label">{item.label}</span>
                                    <div className="chart-track">
                                        <div className={`chart-bar ${statusClass(item.status)}`}
                                             style={{ width: `${item.count / applications.length * 100}%` }} />
                                    </div>
                                    <strong>{item.count}</strong>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="crm-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Короткий підсумок</h2>
                            <p>Стан твого пошуку роботи</p>
                        </div>
                    </div>
                    <div className="summary-list">
                        <div><span>Компаній у каталозі</span><strong>{companies.length}</strong></div>
                        <div><span>Збережені вакансії</span><strong>{applications.filter(a => a.status === 'SAVED').length}</strong></div>
                        <div><span>Відмови</span><strong>{applications.filter(a => a.status === 'REJECTED').length}</strong></div>
                        <div><span>Працевлаштування</span><strong>{applications.filter(a => a.status === 'HIRED').length}</strong></div>
                    </div>
                </section>
            </div>

            <section className="crm-panel applications-panel" id="applications">
                <div className="panel-heading">
                    <div>
                        <h2>Мої відгуки</h2>
                        <p>Переглядай і керуй збереженими вакансіями</p>
                    </div>
                    <button className="btn btn-outline" onClick={() => void loadData()}>
                        <RefreshCw size={17} /> Оновити
                    </button>
                </div>

                <div className="table-toolbar">
                    <div className="search-field">
                        <Search size={18} />
                        <input aria-label="Пошук вакансій" value={search}
                               onChange={e => setSearch(e.target.value)} />
                    </div>
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                        <option value="ALL">Усі статуси</option>
                        {statusOptions.map(([value, label]) =>
                            <option key={value} value={value}>{label}</option>
                        )}
                    </select>
                </div>

                <div className="table-scroll">
                    <table className="crm-table">
                        <thead>
                        <tr>
                            <th>Вакансія / компанія</th>
                            <th>Статус</th>
                            <th>Зарплата</th>
                            <th>Джерело</th>
                            <th>Дата відгуку</th>
                            <th>Дії</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredApplications.map(a => (
                            <tr key={a.id}>
                                <td>
                                    <div className="job-cell">
                                        <div className="company-avatar">{a.company.name.charAt(0).toUpperCase()}</div>
                                        <div><strong>{a.jobTitle}</strong><span>{a.company.name}</span></div>
                                    </div>
                                </td>
                                <td>
                    <span className={`status-chip ${statusClass(a.status)}`}>
                      {statusNames[a.status]}
                    </span>
                                </td>
                                <td>{formatSalary(a)}</td>
                                <td>{sourceOptions.find(s => s.value === a.source)?.label || '—'}</td>
                                <td>{formatDate(a.appliedAt)}</td>
                                <td>
                                    <div className="row-actions">
                                        {a.vacancyUrl && /^https?:\/\//i.test(a.vacancyUrl) && (
                                            <a className="icon-button" href={a.vacancyUrl} target="_blank"
                                               rel="noopener noreferrer" title="Відкрити вакансію">
                                                <ExternalLink size={17} />
                                            </a>
                                        )}
                                        <button type="button" className="icon-button" title="Історія статусів"
                                                aria-label={`Історія ${a.jobTitle}`} onClick={() => setHistoryApp(a)}>
                                            <History size={17} />
                                        </button>
                                        <button type="button" className="icon-button" title="Редагувати"
                                                aria-label={`Редагувати ${a.jobTitle}`} onClick={() => openEdit(a)}>
                                            <Pencil size={17} />
                                        </button>
                                        <button type="button" className="icon-button delete-button"
                                                title="Видалити" aria-label={`Видалити ${a.jobTitle}`}
                                                onClick={() => void handleDelete(a)}>
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {loading ? (
                    <div className="table-empty">Завантаження...</div>
                ) : filteredApplications.length === 0 ? (
                    <div className="table-empty">
                        <BriefcaseBusiness size={30} />
                        <h3>Відгуків не знайдено</h3>
                        <p>Додай нову вакансію або зміни параметри пошуку.</p>
                        <button className="btn btn-primary" onClick={openCreate}>
                            <Plus size={17} /> Додати відгук
                        </button>
                    </div>
                ) : (
                    <div className="table-footer">
                        Показано {filteredApplications.length} із {applications.length}
                    </div>
                )}
            </section>

            {modalOpen && (
                <div className="modal-overlay">
                    <div className="modal-card" role="dialog" aria-modal="true"
                         aria-labelledby="application-modal-title">
                        <div className="modal-heading">
                            <div>
                                <h2 id="application-modal-title">
                                    {editingId !== null ? 'Редагування вакансії' : 'Новий відгук'}
                                </h2>
                                <p>{editingId !== null
                                    ? 'Зміни інформацію про вакансію.'
                                    : 'Додай вакансію до свого JobTrack.'}</p>
                            </div>
                            <button type="button" className="icon-button"
                                    onClick={closeModal} aria-label="Закрити">
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="modal-form">
                            {formError && <div className="alert-error">{formError}</div>}

                            <div className="form-row">
                                <label className="form-field">
                                    Назва вакансії *
                                    <input required maxLength={255} value={form.jobTitle}
                                           onChange={e => updateForm('jobTitle', e.target.value)} />
                                </label>
                                <label className="form-field">
                                    Компанія *
                                    <input required list="company-suggestions" autoComplete="off"
                                           value={form.companyName}
                                           onChange={e => updateForm('companyName', e.target.value)} />
                                    <datalist id="company-suggestions">
                                        {companies.map(c => <option key={c.id} value={c.name} />)}
                                    </datalist>
                                </label>
                            </div>

                            <label className="form-field">
                                Посилання на вакансію
                                <input type="url" maxLength={1500} value={form.vacancyUrl}
                                       onChange={e => updateForm('vacancyUrl', e.target.value)} />
                            </label>

                            <div className="form-row">
                                <label className="form-field">
                                    Джерело
                                    <select value={form.source}
                                            onChange={e => updateForm('source', e.target.value as JobSource)}>
                                        {sourceOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </label>
                                <label className="form-field">
                                    Формат роботи
                                    <select value={form.workFormat}
                                            onChange={e => updateForm('workFormat', e.target.value as WorkFormat)}>
                                        <option value="REMOTE">Віддалено</option>
                                        <option value="HYBRID">Гібрид</option>
                                        <option value="OFFICE">Офіс</option>
                                    </select>
                                </label>
                            </div>

                            <div className="form-row">
                                <label className="form-field">
                                    Зарплата від
                                    <input type="number" min="0" value={form.salaryMin}
                                           onChange={e => updateForm('salaryMin', e.target.value)} />
                                </label>
                                <label className="form-field">
                                    Зарплата до
                                    <input type="number" min="0" value={form.salaryMax}
                                           onChange={e => updateForm('salaryMax', e.target.value)} />
                                </label>
                                <label className="form-field small-field">
                                    Валюта
                                    <select value={form.currency}
                                            onChange={e => updateForm('currency', e.target.value)}>
                                        <option value="UAH">UAH</option>
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                    </select>
                                </label>
                            </div>

                            <div className="form-row">
                                <label className="form-field">
                                    Статус
                                    <select value={form.status}
                                            onChange={e => updateForm('status', e.target.value as ApplicationStatus)}>
                                        {statusOptions.map(([value, label]) =>
                                            <option key={value} value={value}>{label}</option>
                                        )}
                                    </select>
                                </label>
                                <label className="form-field">
                                    Пріоритет
                                    <select value={form.priority}
                                            onChange={e => updateForm('priority', e.target.value as Priority)}>
                                        <option value="LOW">Низький</option>
                                        <option value="MEDIUM">Середній</option>
                                        <option value="HIGH">Високий</option>
                                    </select>
                                </label>
                            </div>

                            <div className="form-row">
                                <label className="form-field">
                                    Місто
                                    <input maxLength={255} value={form.city}
                                           onChange={e => updateForm('city', e.target.value)} />
                                </label>
                                <label className="form-field">
                                    Дата відгуку
                                    <input type="date" value={form.appliedAt}
                                           onChange={e => updateForm('appliedAt', e.target.value)} />
                                </label>
                            </div>

                            <label className="form-field">
                                Опис вакансії
                                <textarea rows={3} maxLength={10000} value={form.description}
                                          onChange={e => updateForm('description', e.target.value)} />
                            </label>

                            <label className="form-field">
                                Особисті нотатки
                                <textarea rows={3} maxLength={5000} value={form.notes}
                                          onChange={e => updateForm('notes', e.target.value)} />
                            </label>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline"
                                        onClick={closeModal} disabled={saving}>Скасувати</button>
                                <button type="submit" className="btn btn-primary"
                                        disabled={saving || loading}>
                                    {saving ? 'Зберігаємо...' : editingId !== null
                                        ? 'Зберегти зміни' : 'Створити відгук'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {historyApp && (
                <StatusHistoryModal
                    applicationId={historyApp.id}
                    title={`${historyApp.jobTitle} · ${historyApp.company.name}`}
                    onClose={() => setHistoryApp(null)}
                />
            )}
        </>
    )
}

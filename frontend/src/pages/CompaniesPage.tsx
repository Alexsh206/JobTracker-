
import { useEffect, useMemo, useState } from 'react'
import { Building2, Search, ExternalLink } from 'lucide-react'
import api from '../api/api'
import type { Company } from '../types/Company'

export default function CompaniesPage() {
    const [companies, setCompanies] = useState<Company[]>([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        api.get<Company[]>('/companies')
            .then(response => setCompanies(response.data))
            .catch(() => setError('Не вдалося завантажити компанії.'))
            .finally(() => setLoading(false))
    }, [])

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()

        return companies
            .filter(company =>
                company.name.toLowerCase().includes(query) ||
                (company.industry || '').toLowerCase().includes(query)
            )
            .sort((a, b) => a.name.localeCompare(b.name, 'uk'))
    }, [companies, search])

    return (
        <>
            <div className="crm-heading">
                <div>
                    <div className="eyebrow">COMPANY DIRECTORY</div>
                    <h1>Каталог компаній</h1>
                    <p>Роботодавці українського ринку праці.</p>
                </div>
            </div>

            <div className="directory-summary">
                <div className="stat-icon">
                    <Building2 size={22} />
                </div>
                <div>
                    <strong>{companies.length} компаній</strong>
                    <p>Доступні для вибору під час додавання відгуку</p>
                </div>
            </div>

            <section className="crm-panel">
                <div className="panel-heading">
                    <div>
                        <h2>Усі компанії</h2>
                        <p>Знайди роботодавця за назвою або галуззю</p>
                    </div>
                </div>

                <div className="table-toolbar">
                    <div className="search-field">
                        <Search size={18} />
                        <input
                            placeholder="Пошук компанії..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {error && <div className="alert-error">{error}</div>}

                {loading ? (
                    <div className="table-empty">Завантаження...</div>
                ) : (
                    <>
                        <div className="table-scroll">
                            <table className="crm-table">
                                <thead>
                                <tr>
                                    <th>Компанія</th>
                                    <th>Галузь</th>
                                    <th>Місто</th>
                                    <th>Тип</th>
                                    <th>Сайт</th>
                                </tr>
                                </thead>
                                <tbody>
                                {filtered.map(company => {
                                    const website = company.website?.trim()
                                    const safeWebsite =
                                        website && /^https?:\/\//i.test(website)
                                            ? website
                                            : null

                                    return (
                                        <tr key={company.id}>
                                            <td>
                                                <div className="job-cell">
                                                    <div className="company-avatar">
                                                        {company.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <strong>{company.name}</strong>
                                                </div>
                                            </td>
                                            <td>{company.industry || '—'}</td>
                                            <td>{company.city || '—'}</td>
                                            <td>
                                                {company.global ? 'Каталог' : 'Власна'}
                                            </td>
                                            <td>
                                                {safeWebsite ? (
                                                    <a
                                                        className="directory-link"
                                                        href={safeWebsite}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        Перейти <ExternalLink size={14} />
                                                    </a>
                                                ) : '—'}
                                            </td>
                                        </tr>
                                    )
                                })}
                                </tbody>
                            </table>
                        </div>

                        {filtered.length === 0 && (
                            <div className="table-empty">
                                Компаній за таким запитом немає.
                            </div>
                        )}

                        <div className="table-footer">
                            Показано {filtered.length} компаній
                        </div>
                    </>
                )}
            </section>
        </>
    )
}

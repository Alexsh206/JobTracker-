
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, Eye, EyeOff } from 'lucide-react'
import axios from 'axios'
import api from '../api/api'

interface AuthResponse {
    accessToken: string
    user: {
        id: number
        fullName: string
        email: string
    }
}

export default function LoginPage() {
    const navigate = useNavigate()

    const [isRegister, setIsRegister] = useState(false)
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError('')
        setLoading(true)

        try {
            const endpoint = isRegister
                ? '/auth/register'
                : '/auth/login'

            const payload = isRegister
                ? { fullName, email, password }
                : { email, password }

            const response = await api.post<AuthResponse>(
                endpoint,
                payload
            )

            sessionStorage.setItem(
                'jobtrack_token',
                response.data.accessToken
            )

            sessionStorage.setItem(
                'jobtrack_user',
                JSON.stringify(response.data.user)
            )

            navigate('/', { replace: true })
        } catch (err) {
            if (axios.isAxiosError(err)) {
                if (err.response?.status === 409) {
                    setError('Користувач з таким email вже існує.')
                } else if (err.response?.status === 401) {
                    setError('Неправильний email або пароль.')
                } else if (err.response?.status === 400) {
                    setError('Перевір правильність введених даних.')
                } else {
                    setError('Не вдалося виконати запит.')
                }
            } else {
                setError('Виникла невідома помилка.')
            }
        } finally {
            setLoading(false)
        }
    }

    function switchMode() {
        setIsRegister(!isRegister)
        setError('')
        setPassword('')
    }

    return (
        <div className="auth-page">
            <div className="auth-container">

                <div className="auth-brand">
                    <div className="auth-brand-icon">
                        <BriefcaseBusiness size={24} />
                    </div>
                    <span>JobTrack</span>
                </div>

                <div className="auth-card">
                    <div className="auth-header">
                        <h1>
                            {isRegister
                                ? 'Створи свій акаунт'
                                : 'З поверненням!'}
                        </h1>
                        <p>
                            {isRegister
                                ? 'Почни керувати пошуком роботи в одному місці.'
                                : 'Увійди, щоб переглянути свої відгуки та вакансії.'}
                        </p>
                    </div>

                    {error && (
                        <div className="alert-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">

                        {isRegister && (
                            <label className="form-field">
                                Ім'я та прізвище
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={e => setFullName(e.target.value)}
                                    placeholder="Олексій Шевченко"
                                    maxLength={100}
                                    autoComplete="name"
                                    required
                                />
                            </label>
                        )}

                        <label className="form-field">
                            Email
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="example@gmail.com"
                                autoComplete="email"
                                required
                            />
                        </label>

                        <label className="form-field">
                            Пароль
                            <div className="password-field">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Введи пароль"
                                    autoComplete={
                                        isRegister
                                            ? 'new-password'
                                            : 'current-password'
                                    }
                                    minLength={isRegister ? 8 : undefined}
                                    maxLength={isRegister ? 72 : undefined}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                        showPassword
                                            ? 'Приховати пароль'
                                            : 'Показати пароль'
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}
                                </button>
                            </div>
                        </label>

                        {isRegister && (
                            <p className="password-hint">
                                Пароль має містити щонайменше 8 символів.
                            </p>
                        )}

                        <button
                            className="btn btn-primary auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? 'Зачекай...'
                                : isRegister
                                    ? 'Зареєструватися'
                                    : 'Увійти'}
                        </button>
                    </form>

                    <div className="auth-footer">
            <span>
              {isRegister
                  ? 'Вже маєш акаунт?'
                  : 'Ще немає акаунта?'}
            </span>

                        <button type="button" onClick={switchMode}>
                            {isRegister
                                ? 'Увійти'
                                : 'Зареєструватися'}
                        </button>
                    </div>
                </div>

                <p className="auth-bottom-text">
                    JobTrack CRM — твій простір для пошуку роботи
                </p>
            </div>
        </div>
    )
}

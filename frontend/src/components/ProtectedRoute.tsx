
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import api from '../api/api'

export default function ProtectedRoute() {
    const token = sessionStorage.getItem('jobtrack_token')

    const [authorized, setAuthorized] = useState<boolean | null>(
        token ? null : false
    )

    useEffect(() => {
        if (!token) return

        let active = true

        api.get('/auth/me')
            .then(response => {
                if (!active) return

                sessionStorage.setItem(
                    'jobtrack_user',
                    JSON.stringify(response.data)
                )
                setAuthorized(true)
            })
            .catch(() => {
                if (!active) return

                sessionStorage.removeItem('jobtrack_token')
                sessionStorage.removeItem('jobtrack_user')
                setAuthorized(false)
            })

        return () => {
            active = false
        }
    }, [token])

    if (authorized === null) {
        return (
            <div className="auth-loading">
                Перевіряємо авторизацію...
            </div>
        )
    }

    if (!authorized) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />
}

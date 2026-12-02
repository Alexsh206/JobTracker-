
import axios from 'axios'

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use(config => {
    const token = sessionStorage.getItem('jobtrack_token')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

api.interceptors.response.use(
    response => response,
    error => {
        if (axios.isAxiosError(error)) {
            console.error('API request failed:', {
                url: error.config?.url,
                method: error.config?.method,
                status: error.response?.status,
                message: error.response?.data
            })
        }

        return Promise.reject(error)
    }
)

export default api

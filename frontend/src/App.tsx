import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import CRMPage from './pages/CRMPage'
import KanbanPage from './pages/KanbanPage'
import CompaniesPage from './pages/CompaniesPage'
import AnalyticsPage from './pages/AnalyticsPage'
import LoginPage from './pages/LoginPage'

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                        <Route index element={<CRMPage />} />
                        <Route path="/kanban" element={<KanbanPage />} />
                        <Route path="/companies" element={<CompaniesPage />} />
                        <Route path="/analytics" element={<AnalyticsPage />} />
                    </Route>
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

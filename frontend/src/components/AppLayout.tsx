
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard, Building2, BriefcaseBusiness, Columns3,
    ChartNoAxesCombined, PanelLeftClose, PanelLeftOpen, LogOut
} from 'lucide-react'

const menu = [
    { path: '/', label: 'Головна', icon: LayoutDashboard, end: true },
    { path: '/kanban', label: 'Kanban-дошка', icon: Columns3, end: false },
    { path: '/companies', label: 'Компанії', icon: Building2, end: false },
    { path: '/analytics', label: 'Аналітика', icon: ChartNoAxesCombined, end: false }
]

export default function AppLayout() {
    const [collapsed, setCollapsed] = useState(false)
    const navigate = useNavigate()

    function logout() {
        sessionStorage.removeItem('jobtrack_token')
        sessionStorage.removeItem('jobtrack_user')
        navigate('/login', { replace: true })
    }

    return (
        <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="brand-icon"><BriefcaseBusiness size={21} /></div>
                    {!collapsed && <span className="brand-name">JobTrack</span>}
                </div>

                <div className="sidebar-section">
                    {!collapsed && <span className="sidebar-caption">WORKSPACE</span>}
                    {menu.map(item => {
                        const Icon = item.icon
                        return (
                            <NavLink key={item.path} to={item.path} end={item.end}
                                     title={collapsed ? item.label : undefined}
                                     className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                                <Icon size={19} />
                                {!collapsed && <span>{item.label}</span>}
                            </NavLink>
                        )
                    })}
                </div>

                <div className="sidebar-footer">
                    <button type="button" className="sidebar-toggle" onClick={logout}>
                        <LogOut size={19} />
                        {!collapsed && <span>Вийти</span>}
                    </button>
                    <button type="button" className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
                        {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
                        {!collapsed && <span>Згорнути меню</span>}
                    </button>
                </div>
            </aside>

            <div className="main-area">
                <header className="topbar">
                    <span className="topbar-title">Job Search Workspace</span>
                    <div className="topbar-user">
                        <div className="user-avatar">JT</div>
                        <span>My Workspace</span>
                    </div>
                </header>
                <main className="content"><Outlet /></main>
            </div>
        </div>
    )
}

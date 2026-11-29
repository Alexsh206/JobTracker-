import { NavLink, Outlet } from 'react-router-dom'
import {
    LayoutDashboard,
    Building2,
    BriefcaseBusiness,
    PanelLeftClose,
    PanelLeftOpen,
} from 'lucide-react'
import { useState } from 'react'

export default function AppLayout() {
    const [collapsed, setCollapsed] = useState(false)

    return (
        <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
    <aside className="sidebar">
    <div className="sidebar-header">
    <div className="brand-icon">
    <BriefcaseBusiness size={21} />
    </div>
    {!collapsed && (
        <span className="brand-name">JobTrack</span>
    )}
    </div>

    <div className="sidebar-section">
        {!collapsed && (
        <span className="sidebar-caption">WORKSPACE</span>
    )}

    <NavLink
        to="/"
    end
    className={({ isActive }) =>
    `sidebar-link ${isActive ? 'active' : ''}`
}
>
    <LayoutDashboard size={19} />
    {!collapsed && <span>Головна</span>}
    </NavLink>

    <NavLink
        to="/companies"
        className={({ isActive }) =>
        `sidebar-link ${isActive ? 'active' : ''}`
    }
    >
        <Building2 size={19} />
        {!collapsed && <span>Компанії</span>}
        </NavLink>
        </div>

        <div className="sidebar-footer">
        <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Згорнути або розгорнути меню"
            >
            {collapsed
                ? <PanelLeftOpen size={19} />
        : <PanelLeftClose size={19} />}
            {!collapsed && <span>Згорнути меню</span>}
            </button>
            </div>
            </aside>

            <div className="main-area">
            <header className="topbar">
            <span className="topbar-title">
                Job Search Workspace
            </span>
            <div className="topbar-user">
            <div className="user-avatar">JT</div>
                <span>My Workspace</span>
            </div>
            </header>

            <main className="content">
                <Outlet />
                </main>
                </div>
                </div>
            )
            }

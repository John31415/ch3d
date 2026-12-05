import { NavLink, Outlet } from 'react-router-dom'
import {
    Home,
    Box,
    Workflow,
    FlaskConical,
    ChartNoAxesCombined,
    Library,
} from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const navigation = [
    { label: 'Overview', path: '/', icon: Home, end: true },
    { label: 'Foundations', path: '/foundations', icon: Box },
    { label: 'Algorithm', path: '/algorithm', icon: Workflow },
    { label: 'Laboratory', path: '/laboratory', icon: FlaskConical },
    { label: 'Analysis', path: '/analysis', icon: ChartNoAxesCombined },
    { label: 'Experiments', path: '/experiments', icon: ChartNoAxesCombined },
    { label: 'Bibliography', path: '/bibliography', icon: Library },
]

function AppLayout() {
    return (
        <div className="app-shell">
            <div className="main-area">
                <header className="topbar">
                    <NavLink to="/" className="brand">
                        <span className="brand-mark">CH</span>

                        <span className="brand-copy">
                            <strong>CH3D</strong>
                            <span>Computational Geometry</span>
                        </span>
                    </NavLink>

                    <nav className="navigation" aria-label="Main navigation">
                        {navigation.map(({ label, path, icon: Icon, end }) => (
                            <NavLink
                                key={path}
                                to={path}
                                end={end}
                                className={({ isActive }) =>
                                    `nav-link ${isActive ? 'active' : ''}`
                                }
                            >
                                <Icon size={16} strokeWidth={1.8} />
                                <span>{label}</span>
                            </NavLink>
                        ))}
                    </nav>

                    <div className="topbar-actions">
                        <span className="topbar-context">
                            RANDOMIZED INCREMENTAL CONSTRUCTION
                        </span>

                        <ThemeToggle />
                    </div>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default AppLayout

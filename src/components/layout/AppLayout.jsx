import { NavLink, Outlet } from 'react-router-dom'
import {
    Home,
    Box,
    Workflow,
    FlaskConical,
    ChartNoAxesCombined,
    Library,
} from 'lucide-react'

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
            <aside className="sidebar">
                <div className="brand">
                    <span className="brand-mark">CH</span>
                    <div>
                        <strong>CH3D</strong>
                        <span>Computational Geometry</span>
                    </div>
                </div>

                <nav className="navigation">
                    <span className="nav-heading">LEARNING PATH</span>

                    {navigation.map(({ label, path, icon: Icon, end }) => (
                        <NavLink
                            key={path}
                            to={path}
                            end={end}
                            className={({ isActive }) =>
                                `nav-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <Icon size={18} strokeWidth={1.8} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <span>Interactive learning platform</span>
                    <span>3D Convex Hulls</span>
                </div>
            </aside>

            <div className="main-area">
                <header className="topbar">
                    <span>Randomized Incremental Construction</span>
                    <span className="version-label">EDUCATIONAL PROJECT</span>
                </header>

                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default AppLayout

import { Suspense } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'
import usePageTitle from '../../hooks/usePageTitle'
import { routes } from '../../routes'

function AppLayout() {
    const { pathname } = useLocation()
    const currentRoute = routes.find((route) => route.path === pathname)

    usePageTitle(currentRoute?.title)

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
                        {routes.map(({ label, path, icon: Icon, end }) => (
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
                    <Suspense
                        fallback={<div className="route-fallback" role="status">Loading…</div>}
                    >
                        <Outlet />
                    </Suspense>
                </main>
            </div>
        </div>
    )
}

export default AppLayout

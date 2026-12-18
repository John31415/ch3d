import { Suspense, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'
import usePageTitle from '../../hooks/usePageTitle'
import { routes } from '../../routes'
import RouteErrorBoundary from './RouteErrorBoundary'

function AppLayout() {
    const { pathname } = useLocation()
    const currentRoute = routes.find((route) => route.path === pathname)

    // The menu is open only for the route where it was opened, so
    // navigating closes it without an effect.
    const [openPath, setOpenPath] = useState(null)
    const menuButtonRef = useRef(null)
    const menuOpen = openPath === pathname
    const MenuIcon = menuOpen ? X : Menu

    usePageTitle(currentRoute?.title)

    function handleKeyDown(event) {
        if (event.key === 'Escape' && menuOpen) {
            setOpenPath(null)
            menuButtonRef.current?.focus()
        }
    }

    return (
        <div className="app-shell">
            <div className="main-area">
                <header className="topbar" onKeyDown={handleKeyDown}>
                    <NavLink to="/" className="brand">
                        <span className="brand-mark">CH</span>

                        <span className="brand-copy">
                            <strong>CH3D</strong>
                            <span>Computational Geometry</span>
                        </span>
                    </NavLink>

                    <nav
                        id="main-navigation"
                        className={`navigation${menuOpen ? ' is-open' : ''}`}
                        aria-label="Main navigation"
                    >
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

                        <button
                            ref={menuButtonRef}
                            type="button"
                            className="menu-toggle"
                            aria-label="Navigation menu"
                            aria-expanded={menuOpen}
                            aria-controls="main-navigation"
                            onClick={() => setOpenPath(menuOpen ? null : pathname)}
                        >
                            <MenuIcon size={18} strokeWidth={1.8} />
                        </button>

                        <ThemeToggle />
                    </div>
                </header>

                <main className="page-content">
                    <RouteErrorBoundary key={pathname}>
                        <Suspense fallback={
                            <div className="route-fallback" role="status">
                                Loading…
                            </div>
                        }>
                            <Outlet />
                        </Suspense>
                    </RouteErrorBoundary>
                </main>
            </div>
        </div>
    )
}

export default AppLayout

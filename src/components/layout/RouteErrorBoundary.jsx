import { Component } from 'react'

// Catches render and lazy-load errors of a route so the shell stays usable.
export default class RouteErrorBoundary extends Component {
    state = { failed: false }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    componentDidCatch(error) {
        console.error(error)
    }

    render() {
        if (!this.state.failed) return this.props.children
        return (
            <div className="route-fallback" role="alert">
                <p>This page could not be loaded.</p>
                <button type="button" onClick={() => window.location.reload()}>
                    Reload
                </button>
            </div>
        )
    }
}
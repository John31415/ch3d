import { Component } from 'react'

// Keeps a failure of the 3D scene (for instance, a WebGL context that cannot
// be created) from unmounting the whole page.
export default class SceneErrorBoundary extends Component {
    constructor(props) {
        super(props)
        this.state = { failed: false }
    }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    render() {
        if (this.state.failed) return this.props.fallback
        return this.props.children
    }
}
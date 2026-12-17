import { STRINGS } from '../strings.js'

function RunStatus({ status, done, total, error }) {
    if (status === 'error') return <p role="alert">{error}</p>
    if (status === 'running') {
        return (
            <div role="status">
                <progress value={done} max={total} aria-label="Experiment progress" />
                <p>{STRINGS.progress(done, total)}</p>
            </div>
        )
    }
    if (status === 'idle') return <p>{STRINGS.empty}</p>
    if (status === 'cancelled') return <p role="status">{STRINGS.cancelled}</p>
    return null
}

export default RunStatus

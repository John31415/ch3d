import { STATUS_LABELS } from './statusLabels.js'

function StatusBadge({ status }) {
    const label = STATUS_LABELS[status]
    if (!label) return <span className="status-badge is-unknown">unknown status: {status}</span>
    return <span className={`status-badge is-${status}`}>{label}</span>
}

export default StatusBadge
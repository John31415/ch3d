import StatusBadge from './StatusBadge.jsx'

// F3: framed visual + control strip + numeric readouts + caption.
// `readouts`: [{ label, value }] shown in mono with tabular figures and
// announced politely when they change.
function Figure({ label, caption, status, controls, readouts = [], children }) {
    return (
        <figure className="figure">
            <div className="figure-stage">{children}</div>

            {controls ? <div className="figure-controls">{controls}</div> : null}

            {readouts.length > 0 ? (
                <dl className="figure-readouts" role="status">
                    {readouts.map((r) => (
                        <div key={r.label} className="figure-readout">
                            <dt>{r.label}</dt>
                            <dd>{r.value}</dd>
                        </div>
                    ))}
                </dl>
            ) : null}

            <figcaption className="figure-caption">
                {label ? <span className="figure-label">{label}</span> : null}
                <span className="figure-text">{caption}</span>
                {status ? <StatusBadge status={status} /> : null}
            </figcaption>
        </figure>
    )
}

export default Figure
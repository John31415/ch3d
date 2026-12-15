import Proof from './Proof.jsx'
import StatusBadge from './StatusBadge.jsx'
import Cite from './Cite.jsx'

// Anatomy of a formal result: label, status, hypothesis, statement,
// collapsible proof, source. `source` = { id, locator } (id from references.js).
function Result({
    id,
    kind = 'Theorem',
    number,
    name,
    status,
    hypothesis,
    source,
    proof,
    proofTitle,
    children,
}) {
    const label = number ? `${kind} ${number}` : kind
    return (
        <section id={id} className={`result is-${kind.toLowerCase()}`}>
            <header className="result-header">
                <h3 className="result-title">
                    <span className="result-label">{label}</span>
                    {name ? <span className="result-name">{name}</span> : null}
                </h3>
                {status ? <StatusBadge status={status} /> : null}
            </header>
            {hypothesis ? (
                <p className="result-hypothesis">
                    <span className="result-hypothesis-label">Hypothesis</span> {hypothesis}
                </p>
            ) : null}
            <div className="result-statement">{children}</div>
            {proof ? <Proof title={proofTitle ?? 'Proof'}>{proof}</Proof> : null}
            {source ? (
                <p className="result-source">
                    Source: <Cite id={source.id} locator={source.locator} />
                </p>
            ) : null}
        </section>
    )
}

export default Result
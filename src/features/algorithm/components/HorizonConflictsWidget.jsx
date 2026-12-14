import { useState } from 'react'
import { horizonConflicts } from '../../../algorithms/convex-hull/horizonConflicts.js'

function IdList({ ids }) {
    if (ids.length === 0) return <span className="pe-empty">none</span>
    return <code className="pe-ids">{ids.join(', ')}</code>
}

export default function HorizonConflictsWidget({ snapshot, previousSnapshot }) {
    const [selected, setSelected] = useState(0)
    const edges = horizonConflicts(snapshot, previousSnapshot)

    if (edges.length === 0) {
        return (
            <section className="pe-widget">
                <h3>Conflict lists of a horizon edge</h3>
                <p className="pe-note" role="note">
                    This step has no horizon: the point is interior, or the state
                    belongs to the initialization. Go to an exterior insertion to
                    see how P(e) = P(f1) ∪ P(f2) is built.
                </p>
            </section>
        )
    }

    const index = Math.min(selected, edges.length - 1)
    const e = edges[index]

    return (
        <section className="pe-widget">
            <h3>Conflict lists of a horizon edge</h3>

            <div className="pe-edges" role="group" aria-label="Horizon edges">
                {edges.map((edge, i) => (
                    <button
                        key={`${edge.from}-${edge.to}`}
                        type="button"
                        aria-pressed={i === index}
                        onClick={() => setSelected(i)}
                    >
                        {edge.from} → {edge.to}
                    </button>
                ))}
            </div>

            <dl className="pe-lists">
                <div>
                    <dt>f1 (visible, removed)</dt>
                    <dd><code>{e.f1 ?? '—'}</code></dd>
                </div>
                <div>
                    <dt>P(f1)</dt>
                    <dd><IdList ids={e.p1} /></dd>
                </div>
                <div>
                    <dt>f2 (kept)</dt>
                    <dd><code>{e.f2 ?? '—'}</code></dd>
                </div>
                <div>
                    <dt>P(f2)</dt>
                    <dd><IdList ids={e.p2} /></dd>
                </div>
                <div>
                    <dt>P(e) = P(f1) ∪ P(f2)</dt>
                    <dd><IdList ids={e.union} /></dd>
                </div>
                <div>
                    <dt>Tested (inserted point discarded)</dt>
                    <dd><IdList ids={e.candidates} /></dd>
                </div>
                <div>
                    <dt>New face {e.newFaceId ?? ''}: conflict list</dt>
                    <dd><IdList ids={e.newList} /></dd>
                </div>
            </dl>

            <p className="pe-note">
                Only the points of P(e) are tested against the new face
                (lines 17–19). Every point that sees the new face is in P(e),
                so the new list is a subset of the tested points.
            </p>
        </section>
    )
}
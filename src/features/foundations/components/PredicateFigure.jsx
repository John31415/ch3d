import { useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import {
    FIXED_FACE, MISS_ZERO, MISS_COPLANAR, MISS_OPPOSITE, compare, failureRate,
} from '../exactOrient.js'
import { DEGENERACY_CASES } from '../degeneracyData.js'
import { predicateStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const KS = Array.from({ length: 13 }, (_, i) => 40 + i)
const TRIALS = 2000
const SEED = 1
const CW = 360
const CH = 230
const ML = 40
const MR = 20
const MT = 12
const MB = 30
const cx = (k) => ML + ((k - 40) / 12) * (CW - ML - MR)

// Control: the fixed face of the audit with its point moved 2^-52 along x.
const CONTROL = { ...FIXED_FACE, p: { ...FIXED_FACE.p, x: FIXED_FACE.p.x + 2 ** -52 } }
const EXAMPLES = [
    { id: 'control', face: CONTROL },
    { id: 'zero', face: MISS_ZERO },
    { id: 'coplanar', face: MISS_COPLANAR },
    { id: 'opposite', face: MISS_OPPOSITE },
]

const sign = (v) => (v > 0 ? '+1' : v < 0 ? '\u22121' : '0')
const num = (v) => (v === 0 ? '0' : v.toExponential(2))

function verdictOf(r) {
    if (r.agree) return 'agree'
    if (r.float === 0) return 'zero'
    if (r.exact === 0) return 'coplanar'
    return 'opposite'
}

function PredicateFigure() {
    const [id, setId] = useState('control')
    const [rows, setRows] = useState(null)

    const example = EXAMPLES.find((e) => e.id === id)
    const r = compare(example.face)
    const v = verdictOf(r)

    const pct = (n) => (100 * n) / TRIALS
    const ymax = rows ? Math.max(1, Math.ceil(Math.max(...rows.map((x) => 100 * x.rate)) * 1.2)) : 1
    const cy = (p) => MT + (1 - p / ymax) * (CH - MT - MB)
    const line = (f) => rows.map((x) => `${cx(x.k)},${cy(f(x))}`).join(' ')

    const readouts = [
        { label: 'float value', value: num(r.value) },
        { label: 'float sign', value: sign(r.float) },
        { label: 'exact sign', value: sign(r.exact) },
        { label: 'visible by float', value: r.float > 0 ? 'yes' : 'no' },
        { label: 'visible exactly', value: r.exact > 0 ? 'yes' : 'no' },
        { label: 'verdict', value: s.verdict[v] },
    ]

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <div className="fig3d-actions">
                    <label className="figure-check">
                        {s.exampleLabel}
                        <select className="figure-select" value={id}
                            onChange={(e) => setId(e.target.value)}>
                            {EXAMPLES.map((e) => (
                                <option key={e.id} value={e.id}>{s.examples[e.id]}</option>
                            ))}
                        </select>
                    </label>
                </div>
            }
        >
            <div className="fig-bd">
                <div className="fig-bd-panel">
                    <h4 className="fig-bd-title">{s.panelA}</h4>
                    <div className="fig-table-scroll">
                        <table className="fig-table fig-table--cycle" aria-label={s.coordsLabel}>
                            <thead>
                                <tr><th>point</th><th>x</th><th>y</th><th>z</th></tr>
                            </thead>
                            <tbody>
                                {['a', 'b', 'c', 'p'].map((name) => (
                                    <tr key={name}>
                                        <td>{name}</td>
                                        <td>{String(example.face[name].x)}</td>
                                        <td>{String(example.face[name].y)}</td>
                                        <td>{String(example.face[name].z)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="fig-bd-panel">
                    <h4 className="fig-bd-title">{s.panelB}</h4>
                    {rows ? (
                        <>
                            <svg className="fig-ring" viewBox={`0 0 ${CW} ${CH}`} role="img"
                                aria-label={s.chartLabel}>
                                {[0, 1, 2, 3, 4].map((i) => {
                                    const p = (i * ymax) / 4
                                    return (
                                        <g key={i}>
                                            <line className="fig-bd-grid-line" x1={ML} x2={CW - MR}
                                                y1={cy(p)} y2={cy(p)} />
                                            <text className="fig-vis-note" x={ML - 6} y={cy(p) + 4}
                                                textAnchor="end">{`${p.toFixed(1)}%`}</text>
                                        </g>
                                    )
                                })}
                                {KS.filter((k) => k % 2 === 0).map((k) => (
                                    <text key={k} className="fig-vis-note" x={cx(k)} y={CH - 10}
                                        textAnchor="middle">{k}</text>
                                ))}
                                <polyline className="fig-bd-series is-f"
                                    points={line((x) => 100 * x.rate)} />
                                <polyline className="fig-bd-series is-e"
                                    points={line((x) => pct(x.floatZero))} />
                                <polyline className="fig-bd-series is-h"
                                    points={line((x) => pct(x.opposite))} />
                                <g>
                                    <line className="fig-bd-series is-f" x1={ML + 8} x2={ML + 34} y1={22} y2={22} />
                                    <text className="fig-vis-note" x={ML + 40} y={26}>total</text>
                                    <line className="fig-bd-series is-e" x1={ML + 8} x2={ML + 34} y1={38} y2={38} />
                                    <text className="fig-vis-note" x={ML + 40} y={42}>float 0</text>
                                    <line className="fig-bd-series is-h" x1={ML + 8} x2={ML + 34} y1={54} y2={54} />
                                    <text className="fig-vis-note" x={ML + 40} y={58}>opposite sign</text>
                                </g>
                            </svg>
                            <div className="fig-table-scroll">
                                <table className="fig-table fig-table--cycle" aria-label={s.sweepTableLabel}>
                                    <thead>
                                        <tr><th>k</th><th>mismatches</th><th>float 0</th><th>opposite</th><th>share</th></tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((x) => (
                                            <tr key={x.k}>
                                                <td>{x.k}</td>
                                                <td>{x.mismatches}</td>
                                                <td>{x.floatZero}</td>
                                                <td>{x.opposite}</td>
                                                <td>{`${(100 * x.rate).toFixed(2)}%`}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    ) : (
                        <p className="fig3d-hint">{s.measureHint}</p>
                    )}
                    <div className="fig3d-actions">
                        <button type="button" className="figure-button"
                            onClick={() => setRows(KS.map((k) => failureRate(k, TRIALS, SEED)))}>
                            {s.measure}
                        </button>
                    </div>
                </div>

                <div className="fig-bd-panel">
                    <h4 className="fig-bd-title">{s.panelC}</h4>
                    <div className="fig-table-scroll">
                        <table className="fig-table fig-table--cycle" aria-label={s.degTableLabel}>
                            <thead>
                                <tr><th>input</th><th>result of the algorithm</th></tr>
                            </thead>
                            <tbody>
                                {DEGENERACY_CASES.map((c) => (
                                    <tr key={c.id}>
                                        <td>{c.input}</td>
                                        <td>{c.observed.join(' | ')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </Figure>
    )
}

export default PredicateFigure
import { useMemo, useRef, useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import GridHandle from './GridHandle.jsx'
import { SIZE, X, Y, clamp, eventToGrid } from '../figureGrid.js'
import { insertPoint2D, nextFreePoint } from '../insert2d.js'
import { incrementalStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const START = [
    { id: 'p1', x: 1, y: 1 }, { id: 'p2', x: 8, y: 0 }, { id: 'p3', x: 10, y: 5 },
]
const START_STATE = { points: START, hull: START }
const START_Q = { x: 7, y: 10 }

const signed = (v) => (v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : '0')

// Label position: just outside the edge (outward normal of a CCW polygon).
function valueLabel(a, b) {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy)
    return {
        x: (a.x + b.x) / 2 + (dy / len) * 0.55,
        y: (a.y + b.y) / 2 - (dx / len) * 0.55,
    }
}

function Incremental2DFigure() {
    const svgRef = useRef(null)
    const [states, setStates] = useState([START_STATE])
    const [q, setQ] = useState(START_Q)
    const [draws, setDraws] = useState(0)

    const { hull, points } = states[states.length - 1]
    const n = hull.length
    const preview = useMemo(() => insertPoint2D(hull, { id: 'q', ...q }), [hull, q])
    const occupied = points.find((p) => p.x === q.x && p.y === q.y) ?? null
    const hullIds = new Set(hull.map((p) => p.id))
    const nVisible = preview.visible.length

    const toGrid = (e) => eventToGrid(svgRef.current, e)
    const onMove = (_id, x, y) => setQ({ x: clamp(x), y: clamp(y) })

    const relocate = (known) => {
        const next = nextFreePoint(known, draws)
        setQ(next.point)
        setDraws(next.counter)
    }

    const insert = () => {
        if (occupied) return
        const point = { id: `p${points.length + 1}`, x: q.x, y: q.y }
        const result = insertPoint2D(hull, point)
        const known = [...points, point]
        setStates([...states, { points: known, hull: result.hull }])
        relocate(known)
    }

    const undo = () => {
        if (states.length > 1) setStates(states.slice(0, -1))
    }

    const reset = () => {
        setStates([START_STATE])
        setQ(START_Q)
        setDraws(0)
    }

    const qStatus = occupied
        ? `occupied by ${occupied.id}`
        : nVisible === 0
            ? s.inside
            : s.sees(nVisible)

    const readouts = [
        { label: '|P|', value: points.length },
        { label: 'h', value: n },
        { label: 'q', value: qStatus },
    ]
    if (!occupied && preview.horizon) {
        readouts.push({
            label: 'horizon',
            value: `a1 = ${preview.horizon.first.id} · ak = ${preview.horizon.last.id}`,
        })
        readouts.push({
            label: 'removed',
            value: preview.removed.length ? preview.removed.map((p) => p.id).join(', ') : '\u2014',
        })
        if (preview.dropped.length) {
            readouts.push({
                label: 'no longer a vertex',
                value: preview.dropped.map((p) => p.id).join(', '),
            })
        }
    }

    const qLabel = `Candidate point q at (${q.x}, ${q.y}): ${qStatus}. ${s.keysHint}`
    const edges = hull.map((a, i) => ({ a, b: hull[(i + 1) % n], i }))

    const gridDots = []
    for (let i = 0; i <= 10; i++) {
        for (let j = 0; j <= 10; j++) {
            gridDots.push(<circle key={`${i}-${j}`} cx={X(i)} cy={Y(j)} r={1.6} />)
        }
    }

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <>
                    <button type="button" className="figure-button" onClick={insert}>
                        {s.insert}
                    </button>
                    <button
                        type="button"
                        className="figure-button"
                        onClick={undo}
                        disabled={states.length === 1}
                    >
                        {s.undo}
                    </button>
                    <button type="button" className="figure-button" onClick={() => relocate(points)}>
                        {s.random}
                    </button>
                    <button type="button" className="figure-button" onClick={reset}>
                        {s.reset}
                    </button>
                </>
            }
        >
            <svg ref={svgRef} viewBox={`0 0 ${SIZE} ${SIZE}`} role="group" aria-label={s.group}>
                <g className="fig-grid">{gridDots}</g>

                <polygon
                    className="fig-hull-area"
                    points={hull.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')}
                />

                {!occupied && preview.horizon
                    ? preview.created.map((e) => (
                        <line
                            key={`${e.from.id}-${e.to.id}`}
                            className="fig-new"
                            x1={X(e.from.x)} y1={Y(e.from.y)}
                            x2={X(e.to.x)} y2={Y(e.to.y)}
                        />
                    ))
                    : null}

                {preview.visible.map((i) => (
                    <line
                        key={`vis-${i}`}
                        className="fig-visible"
                        x1={X(edges[i].a.x)} y1={Y(edges[i].a.y)}
                        x2={X(edges[i].b.x)} y2={Y(edges[i].b.y)}
                    />
                ))}

                {points.map((p) => {
                    const isVertex = hullIds.has(p.id)
                    return (
                        <g key={p.id} aria-hidden="true">
                            <circle
                                className={`fig-point-dot ${isVertex ? 'is-vertex' : 'is-interior'}`}
                                cx={X(p.x)} cy={Y(p.y)} r={6}
                            />
                            <text className="fig-label" x={X(p.x) + 10} y={Y(p.y) + 20}>
                                {p.id}
                            </text>
                        </g>
                    )
                })}

                {preview.removed.map((p) => (
                    <g key={`rm-${p.id}`} className="fig-removed" aria-hidden="true">
                        <line x1={X(p.x) - 7} y1={Y(p.y) - 7} x2={X(p.x) + 7} y2={Y(p.y) + 7} />
                        <line x1={X(p.x) - 7} y1={Y(p.y) + 7} x2={X(p.x) + 7} y2={Y(p.y) - 7} />
                    </g>
                ))}

                {!occupied && preview.horizon
                    ? [
                        ['a1', preview.horizon.first],
                        ['ak', preview.horizon.last],
                    ].map(([name, p]) => (
                        <g key={name} aria-hidden="true">
                            <circle className="fig-horizon" cx={X(p.x)} cy={Y(p.y)} r={13} />
                            <text className="fig-label" x={X(p.x) - 28} y={Y(p.y) - 14}>
                                {name}
                            </text>
                        </g>
                    ))
                    : null}

                {edges.map(({ a, b, i }) => {
                    const pos = valueLabel(a, b)
                    return (
                        <text
                            key={`val-${i}`}
                            className={`fig-value${preview.values[i] > 0 ? ' is-visible' : ''}`}
                            x={X(pos.x)}
                            y={Y(pos.y)}
                            textAnchor="middle"
                            dominantBaseline="central"
                            aria-hidden="true"
                        >
                            {signed(preview.values[i])}
                        </text>
                    )
                })}

                <GridHandle id="q" x={q.x} y={q.y} toGrid={toGrid} onMove={onMove} ariaLabel={qLabel}>
                    <polygon
                        className="fig-query"
                        points={`${X(q.x)},${Y(q.y) - 9} ${X(q.x) + 9},${Y(q.y)} ${X(q.x)},${Y(q.y) + 9} ${X(q.x) - 9},${Y(q.y)}`}
                    />
                    <text className="fig-label" x={X(q.x) + 12} y={Y(q.y) - 10}>q</text>
                </GridHandle>
            </svg>

            <table className="fig-table" aria-label={s.tableLabel}>
                <thead>
                    <tr>
                        <th scope="col">edge</th>
                        <th scope="col">value</th>
                        <th scope="col">sees q</th>
                    </tr>
                </thead>
                <tbody>
                    {edges.map(({ a, b, i }) => (
                        <tr key={`${a.id}-${b.id}`} className={preview.values[i] > 0 ? 'is-visible' : ''}>
                            <td>{`${a.id}\u2192${b.id}`}</td>
                            <td>{signed(preview.values[i])}</td>
                            <td>{preview.values[i] > 0 ? 'yes' : 'no'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Figure>
    )
}

export default Incremental2DFigure
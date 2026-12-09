import { useMemo, useRef, useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import { convexHull2D, locateInHull, fanWeights, formatFraction } from '../hull2d.js'
import { figureStrings as s } from '../strings.js'
import '../../../styles/figures.css'
import Handle from './GridHandle.jsx'
import { GRID, MARGIN, SIZE, UNIT, X, Y, clamp } from '../figureGrid.js'

const INITIAL_POINTS = [
    { id: 'p1', x: 1, y: 1 }, { id: 'p2', x: 8, y: 0 }, { id: 'p3', x: 10, y: 5 },
    { id: 'p4', x: 7, y: 10 }, { id: 'p5', x: 2, y: 8 }, { id: 'p6', x: 5, y: 4 },
    { id: 'p7', x: 4, y: 6 },
]
const INITIAL_Q = { x: 5, y: 5 }

function ConvexCombinationFigure() {
    const svgRef = useRef(null)
    const [points, setPoints] = useState(INITIAL_POINTS)
    const [q, setQ] = useState(INITIAL_Q)
    const [showFan, setShowFan] = useState(true)

    const hull = useMemo(() => convexHull2D(points), [points])
    const hullIds = useMemo(() => new Set(hull.map((p) => p.id)), [hull])
    const location = locateInHull(hull, q)
    const weights = location.status === 'inside' ? fanWeights(hull, q) : null

    const toGrid = (e) => {
        const rect = svgRef.current.getBoundingClientRect()
        const sx = ((e.clientX - rect.left) * SIZE) / rect.width
        const sy = ((e.clientY - rect.top) * SIZE) / rect.height
        return {
            x: Math.round((sx - MARGIN) / UNIT),
            y: GRID - Math.round((sy - MARGIN) / UNIT),
        }
    }

    const onMove = (id, x, y) => {
        const nx = clamp(x)
        const ny = clamp(y)
        if (id === 'q') setQ({ x: nx, y: ny })
        else setPoints((ps) => ps.map((p) => (p.id === id ? { ...p, x: nx, y: ny } : p)))
    }

    const reset = () => {
        setPoints(INITIAL_POINTS)
        setQ(INITIAL_Q)
    }

    const readouts = [
        { label: '|P|', value: points.length },
        { label: 'h', value: hull.length },
        { label: 'q', value: s[location.status] },
    ]
    if (weights) {
        const { triangle, numerators, denominator } = weights
        readouts.push({
            label: 'λ (certificate)',
            value: triangle
                .map((k, j) => `${hull[k].id}: ${formatFraction(numerators[j], denominator)}`)
                .join(' · '),
        })
        readouts.push({
            label: 'Σλ',
            value: formatFraction(numerators.reduce((a, b) => a + b, 0), denominator),
        })
    } else if (location.status === 'outside') {
        const i = location.violated[0]
        readouts.push({
            label: 'separating edge',
            value: `${hull[i].id} → ${hull[(i + 1) % hull.length].id}`,
        })
    }

    const status = location.status
    const qLabel = `Test point q at (${q.x}, ${q.y}), ${status === 'outside' ? 'outside' : status === 'inside' ? 'inside' : 'hull degenerate'}. ${s.keysHint}`

    const gridDots = []
    for (let i = 0; i <= GRID; i++) {
        for (let j = 0; j <= GRID; j++) {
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
                    <button type="button" className="figure-button" onClick={reset}>
                        {s.reset}
                    </button>
                    <label className="figure-check">
                        <input
                            type="checkbox"
                            checked={showFan}
                            onChange={(e) => setShowFan(e.target.checked)}
                        />
                        {s.showFan}
                    </label>
                </>
            }
        >
            <svg
                ref={svgRef}
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                role="group"
                aria-label={s.group}
            >
                <g className="fig-grid">{gridDots}</g>

                {hull.length >= 3 ? (
                    <polygon
                        className="fig-hull-area"
                        points={hull.map((p) => `${X(p.x)},${Y(p.y)}`).join(' ')}
                    />
                ) : null}

                {showFan && hull.length >= 4 ? (
                    <g className="fig-fan">
                        {hull.slice(2, -1).map((p) => (
                            <line
                                key={p.id}
                                x1={X(hull[0].x)} y1={Y(hull[0].y)}
                                x2={X(p.x)} y2={Y(p.y)}
                            />
                        ))}
                    </g>
                ) : null}

                {weights ? (
                    <polygon
                        className="fig-triangle"
                        points={weights.triangle
                            .map((k) => `${X(hull[k].x)},${Y(hull[k].y)}`)
                            .join(' ')}
                    />
                ) : null}

                {location.violated.map((i) => {
                    const a = hull[i]
                    const b = hull[(i + 1) % hull.length]
                    return (
                        <line
                            key={`v-${i}`}
                            className="fig-violated"
                            x1={X(a.x)} y1={Y(a.y)} x2={X(b.x)} y2={Y(b.y)}
                        />
                    )
                })}

                {points.map((p) => {
                    const isVertex = hullIds.has(p.id)
                    return (
                        <Handle
                            key={p.id}
                            id={p.id}
                            x={p.x}
                            y={p.y}
                            toGrid={toGrid}
                            onMove={onMove}
                            ariaLabel={`${p.id} at (${p.x}, ${p.y}), ${isVertex ? 'hull vertex' : 'interior point'}. ${s.keysHint}`}
                        >
                            <circle
                                className={`fig-point-dot ${isVertex ? 'is-vertex' : 'is-interior'}`}
                                cx={X(p.x)} cy={Y(p.y)} r={6}
                            />
                            <text className="fig-label" x={X(p.x) + 10} y={Y(p.y) - 9}>
                                {p.id}
                            </text>
                        </Handle>
                    )
                })}

                <Handle id="q" x={q.x} y={q.y} toGrid={toGrid} onMove={onMove} ariaLabel={qLabel}>
                    <polygon
                        className={`fig-query ${status === 'outside' ? 'is-outside' : ''}`}
                        points={`${X(q.x)},${Y(q.y) - 9} ${X(q.x) + 9},${Y(q.y)} ${X(q.x)},${Y(q.y) + 9} ${X(q.x) - 9},${Y(q.y)}`}
                    />
                    <text className="fig-label" x={X(q.x) + 12} y={Y(q.y) - 10}>q</text>
                </Handle>
            </svg>
        </Figure>
    )
}

export default ConvexCombinationFigure
import { useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import Tex from '../../../components/ui/Tex.jsx'
import { formatFraction } from '../hull2d.js'
import {
    orientationMatrix, orientValue, planeNormal, projectPoint, sideOf,
} from '../orientation3d.js'
import { orientationStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const W = 360
const H = 320
const CX = 180
const CY = 160
const SCALE = 17
const RAD = Math.PI / 180
const OBLIQUE_DEG = 30

const A = { x: 0, y: 0, z: 0 }
const B = { x: 6, y: 0, z: 0 }
const C = { x: 0, y: 6, z: 0 }
const CENTROID = { x: 2, y: 2, z: 0 }
const PLANE = [[-2, -2], [8, -2], [8, 8], [-2, 8]].map(([x, y]) => ({ x, y, z: 0 }))
const INITIAL_Q = { x: 2, y: 2, z: 3 }
const INITIAL_AZIMUTH = 25

const signed = (v) => (v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : '0')

// Small triangular arrowhead on the segment p0 -> p1 at fraction `at`.
function headPoints(p0, p1, at, len = 9, half = 4.5) {
    const dx = p1.x - p0.x
    const dy = p1.y - p0.y
    const d = Math.hypot(dx, dy)
    if (d < len * 1.5) return null
    const ux = dx / d
    const uy = dy / d
    const tx = p0.x + dx * at
    const ty = p0.y + dy * at
    const bx = tx - (ux * len) / 2
    const by = ty - (uy * len) / 2
    return [
        `${tx + (ux * len) / 2},${ty + (uy * len) / 2}`,
        `${bx - uy * half},${by + ux * half}`,
        `${bx + uy * half},${by - ux * half}`,
    ].join(' ')
}

function Slider({ label, aria, value, min, max, step = 1, text, valueText, onChange }) {
    return (
        <label className="fig3d-slider">
            <span>{label}</span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                aria-valuetext={valueText}
                aria-label={aria}
                onChange={(e) => onChange(Number(e.target.value))}
            />
            <span className="fig3d-slider-value" aria-hidden="true">{text ?? value}</span>
        </label>
    )
}

function Orientation3DFigure() {
    const [q, setQ] = useState(INITIAL_Q)
    const [azimuth, setAzimuth] = useState(INITIAL_AZIMUTH)
    const [edgeOn, setEdgeOn] = useState(false)
    const [swapped, setSwapped] = useState(false)

    const face = swapped
        ? [{ name: 'a', p: A }, { name: 'c', p: C }, { name: 'b', p: B }]
        : [{ name: 'a', p: A }, { name: 'b', p: B }, { name: 'c', p: C }]
    const [fa, fb, fc] = face.map((v) => v.p)

    const value = orientValue(fa, fb, fc, q)
    const side = sideOf(value)
    const normalSign = planeNormal(fa, fb, fc).z > 0 ? 1 : -1

    const elevation = (edgeOn ? 0 : OBLIQUE_DEG) * RAD
    const view = (p) => {
        const r = projectPoint(p, azimuth * RAD, elevation)
        return { x: CX + SCALE * r.x, y: CY + SCALE * r.y }
    }

    const plane = PLANE.map(view)
    const tri = face.map((v) => view(v.p))
    const g0 = view(CENTROID)
    const g1 = view({ ...CENTROID, z: 3 * normalSign })
    const nHead = headPoints(g0, g1, 0.92)
    const qs = view(q)
    const foot = view({ x: q.x, y: q.y, z: 0 })

    const matrix = orientationMatrix(fa, fb, fc, q)
    const tex = String.raw`\begin{vmatrix}${matrix
        .map((row) => row.join(' & '))
        .join(String.raw` \\ `)}\end{vmatrix} = ${value}`

    const readouts = [
        { label: 'orient(a,b,c,q)', value: signed(value) },
        { label: 'face', value: `(${face.map((v) => v.name).join(', ')})` },
        { label: 'q lies', value: s[side] },
        { label: '|orient| / 6 = volume of abcq', value: formatFraction(Math.abs(value), 6) },
        { label: 'det [b\u2212a; c\u2212a; q\u2212a]', value: <Tex>{tex}</Tex> },
    ]

    const reset = () => {
        setQ(INITIAL_Q)
        setAzimuth(INITIAL_AZIMUTH)
        setEdgeOn(false)
        setSwapped(false)
    }

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <>
                    <div className="fig3d-sliders">
                        <Slider label="x" aria="q x coordinate" value={q.x} min={-2} max={8}
                            onChange={(x) => setQ({ ...q, x })} />
                        <Slider label="y" aria="q y coordinate" value={q.y} min={-2} max={8}
                            onChange={(y) => setQ({ ...q, y })} />
                        <Slider label="z" aria="q z coordinate" value={q.z} min={-5} max={5}
                            onChange={(z) => setQ({ ...q, z })} />
                        <Slider label="az" aria="view rotation" value={azimuth} min={0} max={355}
                            step={5} text={`${azimuth}\u00b0`} valueText={`${azimuth} degrees`} onChange={setAzimuth} />
                    </div>
                    <div className="fig3d-actions">
                        <button type="button" className="figure-button"
                            onClick={() => setQ({ ...q, z: 3 })}>{s.above}</button>
                        <button type="button" className="figure-button"
                            onClick={() => setQ({ ...q, z: 0 })}>{s.onPlane}</button>
                        <button type="button" className="figure-button"
                            onClick={() => setQ({ ...q, z: -3 })}>{s.below}</button>
                        <button type="button" className="figure-button" aria-pressed={swapped}
                            onClick={() => setSwapped(!swapped)}>{s.swap}</button>
                        <label className="figure-check">
                            <input type="checkbox" checked={edgeOn}
                                onChange={(e) => setEdgeOn(e.target.checked)} />
                            {s.edgeOn}
                        </label>
                        <button type="button" className="figure-button" onClick={reset}>
                            {s.reset}
                        </button>
                    </div>
                </>
            }
        >
            <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={s.describe({ azimuth, edgeOn, q, side, value: signed(value) })}
            >
                <polygon className="fig3d-plane" points={plane.map((p) => `${p.x},${p.y}`).join(' ')} />

                <polygon className="fig3d-face" points={tri.map((p) => `${p.x},${p.y}`).join(' ')} />
                {tri.map((p, i) => {
                    const head = headPoints(p, tri[(i + 1) % 3], 0.55)
                    return head ? <polygon key={`o-${i}`} className="fig3d-order" points={head} /> : null
                })}
                {face.map((v, i) => (
                    <text key={v.name} className="fig3d-label" x={tri[i].x + 8} y={tri[i].y - 8}>
                        {v.name}
                    </text>
                ))}

                <line className="fig3d-normal" x1={g0.x} y1={g0.y} x2={g1.x} y2={g1.y} />
                {nHead ? <polygon className="fig3d-normal-head" points={nHead} /> : null}
                <text className="fig3d-label" x={g1.x + 8} y={g1.y}>n</text>

                <line className="fig3d-drop" x1={qs.x} y1={qs.y} x2={foot.x} y2={foot.y} />
                <circle className="fig3d-foot" cx={foot.x} cy={foot.y} r={3} />
                <polygon
                    className={`fig3d-q is-${side}`}
                    points={`${qs.x},${qs.y - 9} ${qs.x + 9},${qs.y} ${qs.x},${qs.y + 9} ${qs.x - 9},${qs.y}`}
                />
                <text className="fig3d-qlabel" x={qs.x + 13} y={qs.y - 8}>
                    {`q (${side === 'positive' ? '+' : side === 'negative' ? '\u2212' : '0'})`}
                </text>
            </svg>
        </Figure>
    )
}

export default Orientation3DFigure
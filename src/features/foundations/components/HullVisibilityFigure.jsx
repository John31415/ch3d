import { useMemo, useRef, useState, useId } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import FigureSlider from './FigureSlider.jsx'
import {
    buildHull, faceVisibility, horizonEdges, orbitView, qFromSpherical, viewFromQ, horizonCycle, fitScale, hullRadius,
} from '../visibility3d.js'
import { visibilityStrings as s, horizonStrings as h } from '../strings.js'
import '../../../styles/figures.css'
import { ringLayout, clampWalk } from '../horizonRing.js'

const W = 360
const H = 330
const CX = 180
const CY = 165
const VW = 360
const VH = 220
const VCX = 180
const VCY = 110
const VSCALE = 180

const RW = 360
const RH = 250
const RCX = 180
const RCY = 125
const RING_R = 92
const NODE_R = 13

function shorten(a, b, d) {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const l = Math.hypot(dx, dy) || 1
    return { x1: a.x + (dx / l) * d, y1: a.y + (dy / l) * d, x2: b.x - (dx / l) * d, y2: b.y - (dy / l) * d }
}

const INITIAL_Q = { az: 0, el: 0, dist: 2 }
const INITIAL_CAM = { az: 20, el: 25 }

const wrap = (a) => ((a % 360) + 360) % 360
const clampEl = (e) => Math.max(-85, Math.min(85, e))
const fmt = (v) => `${v > 0 ? '+' : v < 0 ? '\u2212' : ''}${Math.abs(v).toFixed(3)}`
const poly = (list, cx, cy, k) => list.map((p) => `${cx + k * p.x},${cy + k * p.y}`).join(' ')

// `showHorizon` is off in section 04 and on in section 05 (same figure).
function HullVisibilityFigure({ showHorizon = false }) {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
    const ARROW = `fig-5-arrow-${uid}`
    const ARROW_ON = `fig-5-arrow-on-${uid}`
    const hull = useMemo(() => buildHull(), [])
    const [qs, setQs] = useState(INITIAL_Q)
    const radius = useMemo(() => hullRadius(hull), [hull])
    const SCALE = fitScale(Math.max(radius, qs.dist))
    const [cam, setCam] = useState(INITIAL_CAM)
    const [selected, setSelected] = useState('')
    const [walk, setWalk] = useState(0)
    const drag = useRef(null)
    const moved = useRef(false)

    const q = useMemo(() => qFromSpherical(hull.center, qs.az, qs.el, qs.dist), [hull, qs])
    const vis = useMemo(() => faceVisibility(hull, q), [hull, q])
    const horizon = useMemo(() => horizonEdges(hull, vis), [hull, vis])
    const cycle = useMemo(() => (showHorizon ? horizonCycle(hull, vis) : []), [hull, vis, showHorizon])
    const n = cycle ? cycle.length : 0
    const w = clampWalk(walk, n)
    const active = cycle && n > 0 ? cycle[w] : null
    const ring = useMemo(
        () => (cycle && cycle.length > 0 ? ringLayout(cycle, RING_R, RCX, RCY) : []),
        [cycle],
    )
    const fromQ = useMemo(
        () => viewFromQ(hull, vis, q, showHorizon ? horizon : []),
        [hull, vis, q, horizon, showHorizon],
    )
    const view = orbitView(hull, vis, cam.az, cam.el)

    const k = vis.filter((f) => f.visible).length
    const total = vis.length
    const chosen = vis.find((f) => f.id === selected) ?? null
    const qp = view.point(q)

    const select = (id) => {
        if (!moved.current) setSelected((cur) => (cur === id ? '' : id))
    }

    const rotate = (dAz, dEl) =>
        setCam((c) => ({ az: wrap(c.az + dAz), el: clampEl(c.el + dEl) }))

    const onPointerDown = (e) => {
        drag.current = { x: e.clientX, y: e.clientY }
        moved.current = false
    }
    const onPointerMove = (e) => {
        if (!drag.current) return
        const dx = e.clientX - drag.current.x
        const dy = e.clientY - drag.current.y
        if (Math.abs(dx) + Math.abs(dy) > 3) moved.current = true
        drag.current = { x: e.clientX, y: e.clientY }
        rotate(dx * 0.5, dy * 0.5)
    }
    const stopDrag = () => {
        drag.current = null
    }
    const onKeyDown = (e) => {
        const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]
        if (!step) return
        e.preventDefault()
        rotate(step[0], step[1])
    }

    const reset = () => {
        setQs(INITIAL_Q)
        setCam(INITIAL_CAM)
        setSelected('')
        setWalk(0)
    }

    const readouts = [
        { label: 'q', value: `(${q.x.toFixed(2)}, ${q.y.toFixed(2)}, ${q.z.toFixed(2)})` },
        { label: 'visible faces', value: k === 0 ? `0 of ${total} (inside)` : `${k} of ${total}` },
    ]
    if (showHorizon) readouts.push({ label: 'horizon edges', value: horizon.length })
    if (showHorizon && cycle === null) readouts.push({ label: 'horizon', value: h.notSimple })
    if (active) {
        readouts.push({ label: `edge ${w + 1}`, value: `${active.from}\u2192${active.to}` })
        readouts.push({ label: 'new face', value: `(${active.from}, ${active.to}, q)` })
    }
    if (fromQ.clipped > 0) readouts.push({ label: 'cut by the camera plane', value: fromQ.clipped })
    if (chosen) {
        readouts.push({ label: 'face', value: `${chosen.id} (${chosen.ids.join(', ')})` })
        readouts.push({
            label: 'orient(a,b,c,q)',
            value: `${fmt(chosen.value)} \u2192 ${chosen.visible ? s.visible : s.hidden}`,
        })
    }

    const faceClass = (f) =>
        `fig-vis-face ${f.visible ? 'is-visible' : 'is-hidden'}`

    return (
        <Figure
            enlargeable
            label={showHorizon ? h.label : s.label}
            caption={showHorizon ? h.caption : s.caption}
            readouts={readouts}
            controls={
                <>
                    <p className="fig3d-hint">{s.qHint}</p>
                    <div className="fig3d-sliders">
                        <FigureSlider label="az" aria="q azimuth" value={qs.az} min={0} max={355}
                            step={5} text={`${qs.az}\u00b0`} valueText={`${qs.az} degrees`}
                            onChange={(az) => setQs({ ...qs, az })} />
                        <FigureSlider label="el" aria="q elevation" value={qs.el} min={-85} max={85}
                            step={5} text={`${qs.el}\u00b0`} valueText={`${qs.el} degrees`}
                            onChange={(el) => setQs({ ...qs, el })} />
                        <FigureSlider label="d" aria="q distance" value={qs.dist} min={1} max={3}
                            step={0.1} text={qs.dist.toFixed(1)}
                            onChange={(dist) => setQs({ ...qs, dist })} />
                    </div>
                    {showHorizon && n > 0 ? (
                        <div className="fig3d-sliders">
                            <FigureSlider label="walk" aria={h.walkAria} value={w + 1} min={1} max={n} step={1}
                                text={`${w + 1}/${n}`} valueText={`edge ${w + 1} of ${n}`}
                                onChange={(v) => setWalk(v - 1)} />
                            <button type="button" className="figure-button" aria-label={h.prev}
                                onClick={() => setWalk((w + n - 1) % n)}>{'\u2039'}</button>
                            <button type="button" className="figure-button" aria-label={h.next}
                                onClick={() => setWalk((w + 1) % n)}>{'\u203a'}</button>
                        </div>
                    ) : null}
                    <div className="fig3d-actions">
                        <label className="figure-check">
                            {s.inspect}
                            <select className="figure-select" value={selected}
                                onChange={(e) => setSelected(e.target.value)}>
                                <option value="">{s.none}</option>
                                {vis.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {`${f.id} \u00b7 ${f.visible ? s.visible : s.hidden}`}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <button type="button" className="figure-button" onClick={reset}>
                            {s.reset}
                        </button>
                    </div>
                </>
            }
        >
            <>
                <div className="fig-vis">
                    <svg
                        className="fig-vis-orbit"
                        viewBox={`0 0 ${W} ${H}`}
                        role="group"
                        tabIndex={0}
                        aria-label={s.orbitLabel({ k, total, q })}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={stopDrag}
                        onPointerCancel={stopDrag}
                        onPointerLeave={stopDrag}
                        onKeyDown={onKeyDown}
                    >
                        {view.faces.map((f) => (
                            <polygon key={f.id} className={faceClass(f)}
                                points={poly(f.points, CX, CY, SCALE)} onClick={() => select(f.id)} />
                        ))}
                        {view.faces.filter((f) => f.id === selected).map((f) => (
                            <polygon key={`sel-${f.id}`} className="fig-vis-selected"
                                points={poly(f.points, CX, CY, SCALE)} />
                        ))}

                        {showHorizon ? (
                            <>
                                <defs>
                                    <marker id={ARROW} markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10"
                                        refX="9" refY="5" orient="auto">
                                        <path className="fig-vis-arrow" d="M0,0 L10,5 L0,10 z" />
                                    </marker>
                                    <marker id={ARROW_ON} markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10"
                                        refX="9" refY="5" orient="auto">
                                        <path className="fig-vis-arrow is-active" d="M0,0 L10,5 L0,10 z" />
                                    </marker>
                                </defs>
                                {(cycle ?? horizon).map((e, i) => {
                                    const a = view.point(hull.positions.get(e.from))
                                    const b = view.point(hull.positions.get(e.to))
                                    const x1 = CX + SCALE * a.x
                                    const y1 = CY + SCALE * a.y
                                    const x2 = CX + SCALE * b.x
                                    const y2 = CY + SCALE * b.y
                                    const on = cycle !== null && i === w
                                    return (
                                        <g key={`${e.from}>${e.to}`}>
                                            <line className={`fig-vis-horizon${on ? ' is-active' : ''}`}
                                                x1={x1} y1={y1} x2={x2} y2={y2}
                                                markerEnd={`url(#${on ? ARROW_ON : ARROW})`} />
                                            {cycle ? (
                                                <text className={`fig-vis-edgenum${on ? ' is-active' : ''}`}
                                                    x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} textAnchor="middle">{i + 1}</text>
                                            ) : null}
                                        </g>
                                    )
                                })}
                            </>
                        ) : null}

                        <polygon
                            className="fig-vis-q"
                            points={`${CX + SCALE * qp.x},${CY + SCALE * qp.y - 9} ${CX + SCALE * qp.x + 9},${CY + SCALE * qp.y} ${CX + SCALE * qp.x},${CY + SCALE * qp.y + 9} ${CX + SCALE * qp.x - 9},${CY + SCALE * qp.y}`}
                        />
                        <text className="fig-vis-label" x={CX + SCALE * qp.x + 13} y={CY + SCALE * qp.y - 8}>q</text>
                    </svg>

                    {showHorizon ? (
                        n > 0 ? (
                            <svg className="fig-ring" viewBox={`0 0 ${RW} ${RH}`} role="img" aria-label={h.ringLabel(cycle)}>
                                {ring.map((p) => (
                                    <line key={`s-${p.from}`} className="fig-ring-spoke" x1={RCX} y1={RCY} x2={p.x} y2={p.y} />
                                ))}
                                {ring.map((p, i) => {
                                    const nx = ring[(i + 1) % n]
                                    const l = shorten(p, nx, NODE_R + 1)
                                    const on = i === w
                                    return (
                                        <g key={`e-${p.from}`} onClick={() => setWalk(i)}>
                                            <line className="fig-ring-hit" x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
                                            <line className={`fig-ring-edge${on ? ' is-active' : ''}`}
                                                x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
                                                markerEnd={`url(#${on ? ARROW_ON : ARROW})`} />
                                        </g>
                                    )
                                })}
                                {ring.map((p, i) => (
                                    <g key={`n-${p.from}`}>
                                        <circle className={`fig-ring-node${i === w ? ' is-active' : ''}`}
                                            cx={p.x} cy={p.y} r={NODE_R} />
                                        <text className="fig-ring-text" x={p.x} y={p.y}>{p.from}</text>
                                    </g>
                                ))}
                                <polygon className="fig-vis-q"
                                    points={`${RCX},${RCY - 9} ${RCX + 9},${RCY} ${RCX},${RCY + 9} ${RCX - 9},${RCY}`} />
                                <text className="fig-vis-label" x={RCX + 13} y={RCY - 8}>q</text>
                            </svg>
                        ) : (
                            <p className="fig3d-hint">{cycle === null ? h.notSimple : h.nothing}</p>
                        )
                    ) : null}

                    <svg className="fig-vis-from" viewBox={`0 0 ${VW} ${VH}`} role="img"
                        aria-label={s.fromQLabel(k)}>
                        <rect className="fig-vis-frame" x="0.5" y="0.5" width={VW - 1} height={VH - 1} rx="6" />
                        {fromQ.faces.map((f) => (
                            <polygon key={f.id} className="fig-vis-face is-visible"
                                points={poly(f.points, VCX, VCY, VSCALE)} onClick={() => select(f.id)} />
                        ))}
                        {fromQ.faces.filter((f) => f.id === selected).map((f) => (
                            <polygon key={`sel-${f.id}`} className="fig-vis-selected"
                                points={poly(f.points, VCX, VCY, VSCALE)} />
                        ))}
                        {fromQ.outline.map((e, i) => (
                            <line key={i} className="fig-vis-horizon"
                                x1={VCX + VSCALE * e.from.x} y1={VCY + VSCALE * e.from.y}
                                x2={VCX + VSCALE * e.to.x} y2={VCY + VSCALE * e.to.y} />
                        ))}
                        {k === 0 ? (
                            <text className="fig-vis-note" x={VCX} y={VCY} textAnchor="middle">{s.nothing}</text>
                        ) : null}
                        <text className="fig-vis-note" x="10" y="18">{s.fromQ}</text>
                    </svg>
                </div>
                {showHorizon && n > 0 ? (
                    <div className="fig-table-scroll">
                        <table className="fig-table fig-table--cycle" aria-label={h.tableLabel}>
                            <thead>
                                <tr><th>#</th><th>edge</th><th>visible face</th><th>hidden face</th><th>new face</th></tr>
                            </thead>
                            <tbody>
                                {cycle.map((e, i) => (
                                    <tr key={e.from} className={i === w ? 'is-active' : ''}
                                        aria-current={i === w ? 'true' : undefined} onClick={() => setWalk(i)}>
                                        <td>
                                            <button type="button" className="fig-row-button" aria-label={h.rowAria(i + 1)}
                                                onClick={() => setWalk(i)}>{i + 1}</button>
                                        </td>
                                        <td>{`${e.from}\u2192${e.to}`}</td>
                                        <td>{e.visibleFaceId}</td>
                                        <td>{e.hiddenFaceId}</td>
                                        <td>{`(${e.from}, ${e.to}, q)`}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : null}
            </>
        </Figure>
    )
}

export default HullVisibilityFigure
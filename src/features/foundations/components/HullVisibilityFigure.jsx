import { useMemo, useRef, useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import FigureSlider from './FigureSlider.jsx'
import {
    buildHull, faceVisibility, horizonEdges, orbitView, qFromSpherical, viewFromQ,
} from '../visibility3d.js'
import { visibilityStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const W = 360
const H = 330
const CX = 180
const CY = 165
const SCALE = 50
const VW = 360
const VH = 220
const VCX = 180
const VCY = 110
const VSCALE = 180

const INITIAL_Q = { az: 0, el: 0, dist: 2 }
const INITIAL_CAM = { az: 20, el: 25 }

const wrap = (a) => ((a % 360) + 360) % 360
const clampEl = (e) => Math.max(-85, Math.min(85, e))
const fmt = (v) => `${v > 0 ? '+' : v < 0 ? '\u2212' : ''}${Math.abs(v).toFixed(3)}`
const poly = (list, cx, cy, k) => list.map((p) => `${cx + k * p.x},${cy + k * p.y}`).join(' ')

// `showHorizon` is off in section 04 and on in section 05 (same figure).
function HullVisibilityFigure({ showHorizon = false }) {
    const hull = useMemo(() => buildHull(), [])
    const [qs, setQs] = useState(INITIAL_Q)
    const [cam, setCam] = useState(INITIAL_CAM)
    const [selected, setSelected] = useState('')
    const drag = useRef(null)
    const moved = useRef(false)

    const q = useMemo(() => qFromSpherical(hull.center, qs.az, qs.el, qs.dist), [hull, qs])
    const vis = useMemo(() => faceVisibility(hull, q), [hull, q])
    const horizon = useMemo(() => horizonEdges(hull, vis), [hull, vis])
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
    }

    const readouts = [
        { label: 'q', value: `(${q.x.toFixed(2)}, ${q.y.toFixed(2)}, ${q.z.toFixed(2)})` },
        { label: 'visible faces', value: k === 0 ? `0 of ${total} (inside)` : `${k} of ${total}` },
    ]
    if (showHorizon) readouts.push({ label: 'horizon edges', value: horizon.length })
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
            label={s.label}
            caption={s.caption}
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

                    {showHorizon
                        ? horizon.map((e) => {
                            const a = view.point(hull.positions.get(e.from))
                            const b = view.point(hull.positions.get(e.to))
                            return (
                                <line key={`${e.from}>${e.to}`} className="fig-vis-horizon"
                                    x1={CX + SCALE * a.x} y1={CY + SCALE * a.y}
                                    x2={CX + SCALE * b.x} y2={CY + SCALE * b.y} />
                            )
                        })
                        : null}

                    <polygon
                        className="fig-vis-q"
                        points={`${CX + SCALE * qp.x},${CY + SCALE * qp.y - 9} ${CX + SCALE * qp.x + 9},${CY + SCALE * qp.y} ${CX + SCALE * qp.x},${CY + SCALE * qp.y + 9} ${CX + SCALE * qp.x - 9},${CY + SCALE * qp.y}`}
                    />
                    <text className="fig-vis-label" x={CX + SCALE * qp.x + 13} y={CY + SCALE * qp.y - 8}>q</text>
                </svg>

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
        </Figure>
    )
}

export default HullVisibilityFigure
import { useMemo, useRef, useState, useId } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import { orbitView, fitScale, hullRadius } from '../visibility3d.js'
import { buildMesh, destination, faceCycle, outgoing } from '../halfEdgeMesh.js'
import { faceLayout, fanLayout } from '../halfEdgeLayout.js'
import { halfEdgeStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const W = 360
const H = 330
const CX = 180
const CY = 165
const FACE_R = 72
const FAN_R = 115
const INITIAL_CAM = { az: 20, el: 25 }

const wrap = (a) => ((a % 360) + 360) % 360
const clampEl = (e) => Math.max(-85, Math.min(85, e))
const pts = (ps) => ps.map((p) => `${p.x},${p.y}`).join(' ')
const away = (p, c, k) => ({ x: p.x + (p.x - c.x) * k, y: p.y + (p.y - c.y) * k })
const mid = (a) => ({ x: (a.x1 + a.x2) / 2, y: (a.y1 + a.y2) / 2 })

// Tag position: just beyond the arrow, on the side it was offset to from its edge.
function tagAt(arrow, from, to) {
    const m = mid(arrow)
    const r = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
    const l = Math.hypot(m.x - r.x, m.y - r.y) || 1
    return { x: m.x + ((m.x - r.x) / l) * 11, y: m.y + ((m.y - r.y) / l) * 11 + 4 }
}

function HalfEdgeFigure() {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
    const ARROW = `fig-6-arrow-${uid}`
    const ARROW_ON = `fig-6-arrow-on-${uid}`
    const mesh = useMemo(() => buildMesh(), [])
    const hull = mesh.hull
    const SCALE = useMemo(() => fitScale(hullRadius(hull), 148), [hull])
    const initial = useMemo(
        () => ({
            face: mesh.faces.get('f36').edge.id,
            vertex: mesh.vertices.get('p4').outgoingHalfEdge.id,
        }),
        [mesh],
    )
    const [mode, setMode] = useState('face')
    const [cur, setCur] = useState(initial)
    const [vertexId, setVertexId] = useState('p4')
    const [cam, setCam] = useState(INITIAL_CAM)
    const drag = useRef(null)
    const moved = useRef(false)

    const e = mesh.byId.get(cur[mode])
    const setCursor = (id) => setCur((c) => ({ ...c, [mode]: id }))

    const baseVis = useMemo(
        () => hull.faces.map((f) => ({ id: f.id, ids: f.ids, visible: false })),
        [hull],
    )
    const view = orbitView(hull, baseVis, cam.az, cam.el)
    const degrees = useMemo(
        () => new Map([...mesh.vertices].map(([id, v]) => [id, outgoing(v).length])),
        [mesh],
    )
    const star = mode === 'vertex' ? outgoing(mesh.vertices.get(vertexId)) : []
    const layout = useMemo(
        () =>
            mode === 'face'
                ? faceLayout(mesh, mesh.byId.get(cur.face).face.id, CX, CY, FACE_R)
                : fanLayout(mesh, vertexId, CX, CY, FAN_R),
        [mode, mesh, cur.face, vertexId],
    )

    const starFaces = new Set(star.map((x) => x.face.id))
    const faceClass = (id) =>
        `fig-he-face${starFaces.has(id) ? ' is-star' : ''}${id === e.twin.face.id ? ' is-twin' : ''}${id === e.face.id ? ' is-active' : ''
        }`

    const rotate = (dAz, dEl) => setCam((c) => ({ az: wrap(c.az + dAz), el: clampEl(c.el + dEl) }))
    const onPointerDown = (ev) => {
        drag.current = { x: ev.clientX, y: ev.clientY }
        moved.current = false
    }
    const onPointerMove = (ev) => {
        if (!drag.current) return
        const dx = ev.clientX - drag.current.x
        const dy = ev.clientY - drag.current.y
        if (Math.abs(dx) + Math.abs(dy) > 3) moved.current = true
        drag.current = { x: ev.clientX, y: ev.clientY }
        rotate(dx * 0.5, dy * 0.5)
    }
    const stopDrag = () => {
        drag.current = null
    }
    const onKeyDown = (ev) => {
        const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[ev.key]
        if (!step) return
        ev.preventDefault()
        rotate(step[0], step[1])
    }
    const pickFace = (id) => {
        if (moved.current) return
        setMode('face')
        setCur((c) => ({ ...c, face: mesh.faces.get(id).edge.id }))
    }
    const chooseVertex = (id) => {
        setVertexId(id)
        setCur((c) => ({ ...c, vertex: mesh.vertices.get(id).outgoingHalfEdge.id }))
    }
    const reset = () => {
        setMode('face')
        setCur(initial)
        setVertexId('p4')
        setCam(INITIAL_CAM)
    }

    const readouts =
        mode === 'face'
            ? [
                { label: 'e', value: e.id },
                { label: 'origin', value: e.origin.id },
                { label: 'dest', value: destination(e).id },
                { label: 'next', value: e.next.id },
                { label: 'prev', value: e.prev.id },
                { label: 'twin', value: e.twin.id },
                { label: 'face', value: e.face.id },
                { label: 'twin face', value: e.twin.face.id },
            ]
            : [
                { label: 'vertex', value: vertexId },
                { label: 'degree', value: star.length },
                { label: 'e', value: e.id },
                { label: 'dest', value: destination(e).id },
                { label: 'twin.next', value: e.twin.next.id },
                { label: 'face', value: e.face.id },
            ]

    const role = (id) =>
        id === e.id ? 'e' : id === e.next.id ? 'next' : id === e.prev.id ? 'prev' : id === e.twin.id ? 'twin' : ''
    const marker = (on) => `url(#${on ? ARROW_ON : ARROW})`

    const arrow = (key, id, a, tag, tagText, roleName = role(id)) => {
        const on = id === e.id || (mode === 'face' && id === e.twin.id)
        const cls = `fig-he-edge${on ? ' is-active' : ''}${roleName === 'next' || roleName === 'prev' || roleName === 'twin' ? ` role-${roleName}` : ''}`
        return (
            <g key={key} onClick={() => setCursor(id)}>
                <line className="fig-ring-hit" x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} />
                <line className={cls} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} markerEnd={marker(on)} />
                {tagText ? <text className="fig-he-tag" x={tag.x} y={tag.y} textAnchor="middle">{tagText}</text> : null}
            </g>
        )
    }

    const rows = mode === 'face' ? faceCycle(e.face) : star

    return (
        <Figure
            enlargeable
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <>
                    <div className="fig3d-actions">
                        <button type="button" className="figure-button" aria-pressed={mode === 'face'}
                            onClick={() => setMode('face')}>{s.modeFace}</button>
                        <button type="button" className="figure-button" aria-pressed={mode === 'vertex'}
                            onClick={() => setMode('vertex')}>{s.modeVertex}</button>
                        {mode === 'face' ? (
                            <label className="figure-check">
                                {s.chooseFace}
                                <select className="figure-select" value={e.face.id}
                                    onChange={(ev) => setCursor(mesh.faces.get(ev.target.value).edge.id)}>
                                    {[...mesh.faces.keys()].map((id) => <option key={id} value={id}>{id}</option>)}
                                </select>
                            </label>
                        ) : (
                            <label className="figure-check">
                                {s.chooseVertex}
                                <select className="figure-select" value={vertexId}
                                    onChange={(ev) => chooseVertex(ev.target.value)}>
                                    {[...mesh.vertices.keys()].map((id) => (
                                        <option key={id} value={id}>{`${id} \u00b7 degree ${degrees.get(id)}`}</option>
                                    ))}
                                </select>
                            </label>
                        )}
                    </div>
                    <div className="fig3d-actions">
                        {mode === 'face' ? (
                            <>
                                <button type="button" className="figure-button" onClick={() => setCursor(e.next.id)}>{'e \u2190 next'}</button>
                                <button type="button" className="figure-button" onClick={() => setCursor(e.prev.id)}>{'e \u2190 prev'}</button>
                                <button type="button" className="figure-button" onClick={() => setCursor(e.twin.id)}>{'e \u2190 twin'}</button>
                            </>
                        ) : null}
                        <button type="button" className="figure-button" onClick={() => setCursor(e.twin.next.id)}>
                            {'e \u2190 twin.next'}
                        </button>
                        <button type="button" className="figure-button" onClick={reset}>{s.reset}</button>
                    </div>
                </>
            }
        >
            <div className="fig-vis">
                <svg className="fig-vis-orbit" viewBox={`0 0 ${W} ${H}`} role="group" tabIndex={0}
                    aria-label={s.orbitLabel} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
                    onPointerUp={stopDrag} onPointerCancel={stopDrag} onPointerLeave={stopDrag}
                    onKeyDown={onKeyDown}>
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
                    {view.faces.map((f) => (
                        <polygon key={f.id} className={faceClass(f.id)}
                            points={f.points.map((p) => `${CX + SCALE * p.x},${CY + SCALE * p.y}`).join(' ')}
                            onClick={() => pickFace(f.id)} />
                    ))}
                    {(() => {
                        const a = view.point(e.origin.position)
                        const b = view.point(destination(e).position)
                        return (
                            <>
                                <line className="fig-he-edge is-active" markerEnd={marker(true)}
                                    x1={CX + SCALE * a.x} y1={CY + SCALE * a.y}
                                    x2={CX + SCALE * b.x} y2={CY + SCALE * b.y} />
                                <circle className="fig-he-origin" cx={CX + SCALE * a.x} cy={CY + SCALE * a.y} r="4" />
                            </>
                        )
                    })()}
                </svg>

                <svg className="fig-ring" viewBox={`0 0 ${W} ${H}`} role="img"
                    aria-label={s.diagramLabel({ mode, id: mode === 'face' ? e.face.id : vertexId, e })}>
                    {mode === 'face' ? (
                        <>
                            {layout.neighbors.map((nb) => (
                                <g key={nb.twinId}>
                                    <polygon className={`fig-he-nb${nb.twinId === e.twin.id ? ' is-twin' : ''}`}
                                        points={pts(nb.points)} />
                                    <text className="fig-he-tag" textAnchor="middle"
                                        x={(nb.points[0].x + nb.points[1].x + nb.points[2].x) / 3}
                                        y={(nb.points[0].y + nb.points[1].y + nb.points[2].y) / 3 + 4}>{nb.faceId}</text>
                                    <text className="fig-he-vlabel" textAnchor="middle"
                                        x={away(nb.points[2], { x: CX, y: CY }, 0.08).x}
                                        y={away(nb.points[2], { x: CX, y: CY }, 0.08).y + 4}>{nb.points[2].id}</text>
                                </g>
                            ))}
                            <polygon className="fig-he-main" points={pts(layout.vertices)} />
                            <text className="fig-he-tag" x={CX} y={CY + 4} textAnchor="middle">{layout.faceId}</text>
                            {layout.vertices.map((v) => {
                                const p = away(v, { x: CX, y: CY }, 0.3)
                                return <text key={v.id} className="fig-he-vlabel" x={p.x} y={p.y + 4} textAnchor="middle">{v.id}</text>
                            })}
                            {layout.edges.map((ed) =>
                                arrow(ed.edgeId, ed.edgeId, ed.arrow, tagAt(ed.arrow, ed.from, ed.to), ed.edgeId === e.id ? 'e' : ''))}
                            {layout.neighbors.map((nb) =>
                                arrow(`t-${nb.twinId}`, nb.twinId, nb.arrow,
                                    tagAt(nb.arrow, nb.points[0], nb.points[1]), ''))}
                        </>
                    ) : (
                        <>
                            {layout.wedges.map((w) => (
                                <g key={w.faceId}>
                                    <polygon className={`fig-he-nb is-star${w.faceId === e.face.id ? ' is-current' : ''}${w.faceId === e.twin.face.id ? ' is-twin' : ''}`} points={pts(w.points)} />
                                    <text className="fig-he-tag" x={w.label.x} y={w.label.y + 4} textAnchor="middle">{w.faceId}</text>
                                </g>
                            ))}
                            {layout.spokes.map((sp) => {
                                const p = away(sp.to, layout.center, 0.14)
                                return <text key={`l-${sp.edgeId}`} className="fig-he-vlabel" x={p.x} y={p.y + 4}
                                    textAnchor="middle">{sp.to.id}</text>
                            })}
                            {layout.spokes.map((sp) =>
                                arrow(sp.edgeId, sp.edgeId, sp.arrow, tagAt(sp.arrow, layout.center, sp.to),
                                    sp.edgeId === e.id ? 'e' : sp.edgeId === e.twin.next.id ? 'twin.next' : ''))}
                            <circle className="fig-he-origin" cx={CX} cy={CY} r="5" />
                            <text className="fig-he-vlabel" x={CX} y={CY + 18} textAnchor="middle">{vertexId}</text>
                        </>
                    )}
                </svg>
                {mode === 'face' ? <p className="fig3d-hint">{s.legend}</p> : null}
            </div>

            <div className="fig-table-scroll">
                <table className="fig-table fig-table--cycle" aria-label={s.tableLabel}>
                    <thead>
                        <tr>
                            <th>half-edge</th><th>origin</th><th>dest</th><th>next</th>
                            <th>prev</th><th>twin</th><th>face</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((x) => (
                            <tr key={x.id} className={x.id === e.id ? 'is-active' : ''}
                                aria-current={x.id === e.id ? 'true' : undefined}>
                                <td>
                                    <button type="button" className="fig-row-button" aria-label={s.pick(x.id)}
                                        onClick={() => setCursor(x.id)}>{x.id}</button>
                                </td>
                                <td>{x.origin.id}</td>
                                <td>{destination(x).id}</td>
                                {[x.next, x.prev, x.twin].map((t, i) => (
                                    <td key={i}>
                                        <button type="button" className="fig-row-button" aria-label={s.go(t.id)}
                                            onClick={() => setCursor(t.id)}>{t.id}</button>
                                    </td>
                                ))}
                                <td>{x.face.id}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Figure>
    )
}

export default HalfEdgeFigure
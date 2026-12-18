import { useDeferredValue, useMemo, useState, useId } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import FigureSlider from './FigureSlider.jsx'
import { boundsRow, boundsSeries } from '../boundsData.js'
import { buildMesh } from '../halfEdgeMesh.js'
import { groupsByFace, groupsByEdge } from '../doubleCount.js'
import { boundsStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const SIZES = [4, 5, 10, 20, 30, 40, 60, 80, 100, 150, 200]
const CW = 360
const CH = 240
const ML = 44
const MR = 44
const MT = 12
const MB = 28
const XMAX = 200
const cx = (n) => ML + (n / XMAX) * (CW - ML - MR)

function BoundsFigure() {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
    const clipId = `fig-7-clip-${uid}`
    const [n, setN] = useState(30)
    const [seed, setSeed] = useState(42)
    const dn = useDeferredValue(n)
    const dseed = useDeferredValue(seed)
    const row = useMemo(() => boundsRow(dn, dseed), [dn, dseed])

    const [series, setSeries] = useState(null)
    const [zoom, setZoom] = useState(false)
    const maxE = series ? Math.max(...series.rows.map((r) => r.edges)) : 0
    const ymax = zoom && series ? Math.max(30, Math.ceil((maxE * 1.15) / 30) * 30) : 600
    const cy = (v) => MT + (1 - v / ymax) * (CH - MT - MB)
    const line = (rows, key) => rows.map((r) => `${cx(r.n)},${cy(r[key])}`).join(' ')

    const mesh = useMemo(() => buildMesh(), [])
    const groupSets = useMemo(
        () => ({ faces: groupsByFace(mesh), edges: groupsByEdge(mesh) }),
        [mesh],
    )
    const [mode, setMode] = useState('faces')
    const [k, setK] = useState(0)
    const groups = groupSets[mode]
    const per = mode === 'faces' ? 3 : 2
    const counted = useMemo(() => new Set(groups.slice(0, k).flat()), [groups, k])
    const chooseMode = (m) => {
        setMode(m)
        setK(0)
    }

    const readouts = [
        { label: 'n', value: row.n },
        { label: 'vertices h', value: row.h },
        { label: 'faces F', value: row.faces },
        { label: 'edges E', value: row.edges },
        { label: 'Euler h \u2212 E + F', value: row.euler },
        { label: 'simplicial', value: row.simplicial ? 'yes' : 'no' },
        { label: 'count', value: `${k} \u00d7 ${per} = ${k * per}` },
    ]

    const rows = [
        ['F', row.faces, `2h\u22124 = ${row.facesBound}`, `2n\u22124 = ${row.facesBoundN}`],
        ['E', row.edges, `3h\u22126 = ${row.edgesBound}`, `3n\u22126 = ${row.edgesBoundN}`],
    ]

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <>
                    <div className="fig3d-sliders">
                        <FigureSlider label="n" aria={s.sliderN} value={n} min={4} max={200} step={1}
                            text={String(n)} valueText={`${n} points`} onChange={setN} />
                        <FigureSlider label="seed" aria={s.sliderSeed} value={seed} min={1} max={99}
                            step={1} text={String(seed)} valueText={`seed ${seed}`} onChange={setSeed} />
                    </div>
                    <div className="fig3d-actions">
                        <button type="button" className="figure-button" aria-pressed={mode === 'faces'}
                            onClick={() => chooseMode('faces')}>{s.byFaces}</button>
                        <button type="button" className="figure-button" aria-pressed={mode === 'edges'}
                            onClick={() => chooseMode('edges')}>{s.byEdges}</button>
                    </div>
                    <div className="fig3d-sliders">
                        <FigureSlider label="groups" aria={s.groups} value={k} min={0} max={groups.length}
                            step={1} text={`${k}/${groups.length}`} valueText={`${k} of ${groups.length}`}
                            onChange={setK} />
                    </div>
                </>
            }
        >
            <div className="fig-bd">
                <div className="fig-bd-panel">
                    <h4 className="fig-bd-title">{s.panelA(row.n, row.seed)}</h4>
                    <table className="fig-table fig-table--cycle" aria-label={s.tableLabel}>
                        <thead>
                            <tr><th>quantity</th><th>measured</th><th>bound in h</th><th>bound in n</th></tr>
                        </thead>
                        <tbody>
                            {rows.map((r) => (
                                <tr key={r[0]}>
                                    {r.map((c, i) => <td key={i}>{c}</td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="fig-bd-panel">
                    <h4 className="fig-bd-title">{s.panelB(series ? series.seed : null)}</h4>
                    {series ? (
                        <svg className="fig-ring" viewBox={`0 0 ${CW} ${CH}`} role="img"
                            aria-label={s.chartLabel(series.seed)}>
                            <defs>
                                <clipPath id={clipId}>
                                    <rect x={ML} y={MT} width={CW - ML - MR} height={CH - MT - MB} />
                                </clipPath>
                            </defs>
                            {[0, 1, 2, 3].map((i) => {
                                const v = (i * ymax) / 3
                                return (
                                    <g key={i}>
                                        <line className="fig-bd-grid-line" x1={ML} x2={CW - MR} y1={cy(v)} y2={cy(v)} />
                                        <text className="fig-vis-note" x={ML - 6} y={cy(v) + 4} textAnchor="end">{Math.round(v)}</text>
                                    </g>
                                )
                            })}
                            {[0, 50, 100, 150, 200].map((v) => (
                                <text key={v} className="fig-vis-note" x={cx(v)} y={CH - 10} textAnchor="middle">{v}</text>
                            ))}
                            <g clipPath={`url(#${clipId})`}>
                                <line className="fig-bd-ref is-dotted" x1={cx(4)} y1={cy(6)} x2={cx(200)} y2={cy(594)} />
                                <line className="fig-bd-ref is-dashed" x1={cx(4)} y1={cy(4)} x2={cx(200)} y2={cy(396)} />
                                <polyline className="fig-bd-series is-e" points={line(series.rows, 'edges')} />
                                <polyline className="fig-bd-series is-f" points={line(series.rows, 'faces')} />
                                <polyline className="fig-bd-series is-h" points={line(series.rows, 'h')} />
                            </g>
                            {!zoom ? (
                                <>
                                    <text className="fig-vis-note" x={cx(200) + 4} y={cy(594) + 4}>{'3n\u22126'}</text>
                                    <text className="fig-vis-note" x={cx(200) + 4} y={cy(396) + 4}>{'2n\u22124'}</text>
                                </>
                            ) : (
                                <text className="fig-vis-note" x={ML + 6} y={MT + 12}>{s.zoomHint}</text>
                            )}
                            {[['edges', 'E'], ['faces', 'F'], ['h', 'h']].map(([key, name]) => {
                                const last = series.rows[series.rows.length - 1]
                                return (
                                    <text key={key} className="fig-vis-label" x={cx(200) + 4} y={cy(last[key]) + 4}>{name}</text>
                                )
                            })}
                        </svg>
                    ) : (
                        <p className="fig3d-hint">{s.measureHint}</p>
                    )}
                    <div className="fig3d-actions">
                        <button type="button" className="figure-button"
                            onClick={() => setSeries({ seed: dseed, rows: boundsSeries(SIZES, dseed) })}>
                            {s.measure}
                        </button>
                        {series ? (
                            <button type="button" className="figure-button" aria-pressed={zoom}
                                onClick={() => setZoom((z) => !z)}>{s.zoom}</button>
                        ) : null}
                    </div>
                </div>

                <div className="fig-bd-panel">
                    <h4 className="fig-bd-title">{s.panelC}</h4>
                    <div
                        className="fig-bd-grid"
                        role="img"
                        aria-label={s.gridLabel(mode, k, mesh.halfEdges.length)}
                    >
                        {mesh.halfEdges.map((e) => (
                            <span key={e.id} aria-hidden="true"
                                className={`fig-bd-cell${counted.has(e.id) ? ' is-counted' : ''}`} />
                        ))}
                    </div>
                </div>
            </div>
        </Figure>
    )
}

export default BoundsFigure
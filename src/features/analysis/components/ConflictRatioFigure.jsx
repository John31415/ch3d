import { useEffect, useRef, useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import { measureRun, summarize } from '../conflictMeasure.js'
import '../../../styles/figures.css'

const SHAPES = ['ball', 'sphere']
const WIDTH = 440
const HEIGHT = 230

function Chart({ rows, sizes }) {
    const top = Math.ceil(Math.max(...rows.flatMap((r) => r.ratios)) / 4) * 4
    const x = (n, shape) =>
        60 + (sizes.indexOf(n) * 350) / Math.max(1, sizes.length - 1) + (shape === 'ball' ? -5 : 5)
    const y = (value) => 190 - (value / top) * 170
    return (
        <svg className="ratio-figure" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img"
            aria-label="Measured sum of candidate set sizes divided by n ln n, per seed and mean">
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                <g key={f}>
                    <line className="ratio-grid" x1="40" x2="430" y1={y(f * top)} y2={y(f * top)} />
                    <text className="ratio-tick" x="30" y={y(f * top)}>{f * top}</text>
                </g>
            ))}
            {sizes.map((n) => (
                <text key={n} className="ratio-tick" x={x(n, '')  - 5} y="208">{n}</text>
            ))}
            <text className="ratio-tick" x="235" y="224">n</text>
            {SHAPES.map((shape) => {
                const series = rows.filter((r) => r.shape === shape)
                return (
                    <g key={shape} className={`ratio-series is-${shape}`}>
                        <polyline points={series.map((r) => `${x(r.n, shape)},${y(r.ratio)}`).join(' ')} />
                        {series.flatMap((r) => r.ratios.map((value, i) => shape === 'ball'
                            ? <circle key={`${r.n}-${i}`} cx={x(r.n, shape)} cy={y(value)} r="2.5" />
                            : <rect key={`${r.n}-${i}`} x={x(r.n, shape) - 2.5} y={y(value) - 2.5} width="5" height="5" />))}
                    </g>
                )
            })}
        </svg>
    )
}

function ConflictRatioFigure({ baseSizes = [25, 50, 100, 200], seeds = 10 }) {
    const [large, setLarge] = useState(false)
    const [rows, setRows] = useState([])
    const [running, setRunning] = useState(false)
    const alive = useRef(true)

    useEffect(() => {
        alive.current = true
        return () => { alive.current = false }
    }, [])

    const sizes = large ? [...baseSizes, 400] : baseSizes

    const run = async () => {
        setRunning(true)
        setRows([])
        const done = []
        for (const shape of SHAPES) {
            for (const n of sizes) {
                // Yield so that the page keeps responding between sizes.
                await new Promise((resolve) => setTimeout(resolve, 0))
                if (!alive.current) return
                const runs = Array.from({ length: seeds }, (_, i) => measureRun(shape, n, i + 1))
                done.push(summarize(shape, n, runs))
                setRows([...done])
            }
        }
        setRunning(false)
    }

    return (
        <Figure
            label="Figure 7.1. Measured candidates per n ln n"
            caption={`${seeds} fixed seeds per size. Circles and solid line: ball. Squares and dashed line: sphere. The proved bound, 48 on this scale, is far above the plot.`}
            readouts={[]}
            controls={
                <div className="fig3d-actions">
                    <label>
                        <input type="checkbox" checked={large} disabled={running}
                            onChange={(e) => { setLarge(e.target.checked); setRows([]) }} />
                        {' '}include n = 400 (slower)
                    </label>
                    <button type="button" className="figure-button" disabled={running} onClick={run}>
                        {running ? 'Measuring…' : 'Measure'}
                    </button>
                </div>
            }
        >
            {rows.length === 0 ? (
                <p className="fig-vis-note">Press Measure to run the algorithm in your browser.</p>
            ) : (
                <>
                    <Chart rows={rows} sizes={sizes} />
                    <div className="results-table-wrap">
                        <table className="results-table">
                            <thead>
                                <tr>
                                    <th scope="col">Input</th>
                                    <th scope="col">n</th>
                                    <th scope="col">mean h</th>
                                    <th scope="col">mean Σ|P(e)| ± sd</th>
                                    <th scope="col">÷ n ln n</th>
                                    <th scope="col">48 n ln n</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r) => (
                                    <tr key={`${r.shape}-${r.n}`}>
                                        <th scope="row">{r.shape}</th>
                                        <td>{r.n}</td>
                                        <td>{r.h.toFixed(1)}</td>
                                        <td>{r.mean.toFixed(0)} ± {r.sd.toFixed(0)}</td>
                                        <td>{r.ratio.toFixed(2)}</td>
                                        <td>{r.bound.toFixed(0)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </Figure>
    )
}

export default ConflictRatioFigure

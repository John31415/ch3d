const W = 340, H = 210, LEFT = 44, RIGHT = 10, TOP = 12, BOTTOM = 26

const MARKERS = {
    cube: <rect x="-3" y="-3" width="6" height="6" />,
    ball: <circle r="3.5" />,
    sphere: <path d="M0 -4.5 L4 3 L-4 3 Z" />,
}

const format = v => (v >= 100 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toPrecision(2))

function SeriesChart({ figure, series }) {
    const points = series.flatMap(s => s.points)
    const sizes = [...new Set(points.map(p => p.n))].sort((a, b) => a - b)
    const tx = Math.log
    const ty = figure.log ? v => Math.log(Math.max(v, 1e-3)) : v => v
    const [x0, x1] = [tx(sizes[0]), tx(sizes.at(-1))]
    const values = points.flatMap(p => [p.y + p.sd, figure.bound ? figure.bound(p.n) : p.y])
    const y0 = figure.log ? ty(Math.min(...points.map(p => p.y))) : 0
    const y1 = figure.log ? ty(Math.max(...values)) : Math.max(...values) * 1.1 || 1
    const x = n => LEFT + (x1 === x0 ? 0.5 : (tx(n) - x0) / (x1 - x0)) * (W - LEFT - RIGHT)
    const y = v => H - BOTTOM - (y1 === y0 ? 0.5 : (ty(v) - y0) / (y1 - y0)) * (H - TOP - BOTTOM)
    const path = list => list.map(([n, v]) => `${x(n)},${y(v)}`).join(' ')
    // Skip x labels closer than 28 units to the previous one.
    const ticks = sizes.reduce(
        (kept, n) => (kept.length && x(n) - x(kept.at(-1)) < 28 ? kept : [...kept, n]), [])

    return (
        <svg className="exp-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${figure.title} against n`}>
            {[0, 0.5, 1].map(t => {
                const value = y0 + t * (y1 - y0)
                const shown = figure.log ? Math.exp(value) : value
                return (
                    <g key={t}>
                        <line className="exp-grid" x1={LEFT} x2={W - RIGHT} y1={y(shown)} y2={y(shown)} />
                        <text x={LEFT - 6} y={y(shown) + 3} textAnchor="end">{format(shown)}</text>
                    </g>
                )
            })}
            {ticks.map(n => <text key={n} x={x(n)} y={H - 8} textAnchor="middle">{n}</text>)}
            {figure.bound && (
                <>
                    <polyline className="exp-bound" points={path(sizes.map(n => [n, figure.bound(n)]))} />
                    <text x={W - RIGHT} y={y(figure.bound(sizes.at(-1))) - 4} textAnchor="end">{figure.boundLabel}</text>
                </>
            )}
            {series.map(s => (
                <g key={s.name} className={`exp-series is-${s.name}`}>
                    <polyline points={path(s.points.map(p => [p.n, p.y]))} />
                    {s.points.map(p => (
                        <g key={p.n}>
                            {p.sd > 0 && <line x1={x(p.n)} x2={x(p.n)} y1={y(p.y - p.sd)} y2={y(p.y + p.sd)} />}
                            <g transform={`translate(${x(p.n)} ${y(p.y)})`}>{MARKERS[s.name]}</g>
                            <title>{`${s.name}, n=${p.n}: ${format(p.y)}${p.sd ? ` ± ${format(p.sd)}` : ''}`}</title>
                        </g>
                    ))}
                </g>
            ))}
        </svg>
    )
}

export default SeriesChart

import { useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import { parseValues, sortByHull } from '../sortByHull.js'
import { sortingStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const RADIUS = 72

function spot(rank, n, cx, radius = RADIUS) {
    const angle = -Math.PI / 2 + (2 * Math.PI * rank) / n
    return [cx + radius * Math.cos(angle), 110 + radius * Math.sin(angle)]
}

function Fan({ cx, title, faces, values, order, walk }) {
    const n = order.length
    const at = (rank) => spot(rank, n, cx).join(',')
    return (
        <g>
            {faces.map((ranks) => (
                <polygon key={ranks.join('-')} className="sort-face" points={ranks.map(at).join(' ')} />
            ))}
            {walk && <polyline className="sort-walk" points={order.map((_, r) => at(r)).join(' ')} />}
            {order.map((index, rank) => {
                const [x, y] = spot(rank, n, cx)
                const [tx, ty] = spot(rank, n, cx, RADIUS + 18)
                return (
                    <g key={index}>
                        <circle className={rank === 0 ? 'sort-vertex is-min' : 'sort-vertex'} cx={x} cy={y} r="4" />
                        <text className="sort-label" x={tx} y={ty}>{values[index]}</text>
                    </g>
                )
            })}
            <text className="sort-title" x={cx} y="218">{title}</text>
        </g>
    )
}

function SortingFigure() {
    const [text, setText] = useState('7, 2, 9, 4, 1')
    const [shown, setShown] = useState(() => {
        const values = [7, 2, 9, 4, 1]
        return { values, result: sortByHull(values) }
    })
    const [error, setError] = useState(false)

    const run = () => {
        const values = parseValues(text)
        setError(!values)
        if (values) setShown({ values, result: sortByHull(values) })
    }

    const random = () => {
        const size = 5 + Math.floor(Math.random() * 4)
        const set = new Set()
        while (set.size < size) set.add(Math.floor(Math.random() * 120) - 20)
        const values = [...set]
        setText(values.join(', '))
        setError(false)
        setShown({ values, result: sortByHull(values) })
    }

    const { values, result } = shown
    const rank = new Map((result.order ?? []).map((index, r) => [index, r]))
    const ranked = (result.faces ?? []).map((f) => f.map((i) => rank.get(i)).sort((a, b) => a - b))
    const isMinFan = ([a, b, c]) => a === 0 && c === b + 1
    const list = result.distinct ? result.order.map((i) => values[i]).join(', ') : '\u2014'

    const readouts = [
        { label: 'n', value: values.length },
        { label: 'faces (2n \u2212 4)', value: result.faces?.length ?? '\u2014' },
        { label: 'comparisons after the hull', value: result.comparisons ?? '\u2014' },
        { label: 'sorted', value: list },
    ]

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <div className="fig3d-actions">
                    <label className="sort-field">
                        {s.input}
                        <input type="text" value={text} onChange={(e) => setText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && run()} />
                    </label>
                    <button type="button" className="figure-button" onClick={run}>{s.run}</button>
                    <button type="button" className="figure-button" onClick={random}>{s.random}</button>
                </div>
            }
        >
            {error && <p className="fig-vis-note" role="alert">{s.invalid}</p>}
            <ol className="sort-steps">
                <li>{s.stepInput} <code>{values.join(', ')}</code></li>
                <li>{s.stepLift} <code>{values.map((x) => `(${x}, ${x * x}, ${x * x * x})`).join(' ')}</code></li>
                <li>{s.stepRead} <code>{list}</code></li>
            </ol>
            {result.distinct ? (
                <svg className="sort-figure" viewBox="0 0 440 228" role="img"
                    aria-label={`Hull faces as two fans; sorted order: ${list}`}>
                    <Fan cx={110} title={s.fanMin} faces={ranked.filter(isMinFan)}
                        values={values} order={result.order} walk />
                    <Fan cx={330} title={s.fanMax} faces={ranked.filter((f) => !isMinFan(f))}
                        values={values} order={result.order} />
                </svg>
            ) : (
                <p className="fig-vis-note">{s.rejected}</p>
            )}
        </Figure>
    )
}

export default SortingFigure

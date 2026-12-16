import { useState } from 'react'
import Figure from '../../../components/ui/Figure.jsx'
import { measureWorstCase } from '../worstCaseMeasure.js'
import { worstCaseStrings as s } from '../strings.js'
import '../../../styles/figures.css'

const DEFAULT_SIZES = [[10, 20], [20, 40], [40, 80]]

function WorstCaseFigure({ sizes = DEFAULT_SIZES }) {
    const [rows, setRows] = useState(null)
    const run = () => setRows(measureWorstCase(sizes))

    const readouts = [
        { label: 'sizes (m, K)', value: sizes.map(([m, K]) => `${m},${K}`).join(' \u00b7 ') },
        { label: 'checks \u2265 bound', value: rows ? (rows.every((r) => r.checks >= r.predicted) ? 'yes' : 'NO') : '\u2014' },
    ]

    return (
        <Figure
            label={s.label}
            caption={s.caption}
            readouts={readouts}
            controls={
                <div className="fig3d-actions">
                    <button type="button" className="figure-button" onClick={run}>{s.run}</button>
                </div>
            }
        >
            {rows ? (
                <table className="fig-table" aria-label={s.tableLabel}>
                    <thead>
                        <tr>
                            <th>n</th><th>m</th><th>K</th><th>conflictChecks</th>
                            <th>m(K\u22121)(K\u22122)/2</th><th>checks/n\u00b3</th><th>\u00d7 previous</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r.n}>
                                <td>{r.n}</td><td>{r.m}</td><td>{r.K}</td>
                                <td>{r.checks}</td><td>{r.predicted}</td>
                                <td>{r.perN3.toFixed(4)}</td>
                                <td>{r.ratio === null ? '\u2014' : r.ratio.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className="fig-vis-note">{s.stale}</p>
            )}
        </Figure>
    )
}

export default WorstCaseFigure
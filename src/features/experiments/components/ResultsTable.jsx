import { SERIES } from '../figures.js'

const pm = ({ mean, sd }) => `${mean.toFixed(0)} ± ${sd.toFixed(0)}`

function ResultsTable({ history }) {
    return (
        <div className="exp-scroll">
            <table className="exp-table">
                <thead>
                    <tr>
                        {['Input', 'n', 'h', 'Created faces', '6n − 20', 'Σ|P(e)|', '48 n ln n', 'Median ms']
                            .map(label => <th key={label} scope="col">{label}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {SERIES.filter(name => history[name]).flatMap(name =>
                        history[name].summaries.map(({ pointCount: n, metrics: m }) => (
                            <tr key={`${name}-${n}`}>
                                <th scope="row">{name}</th>
                                <td>{n}</td>
                                <td>{m.hullVertices.mean.toFixed(1)}</td>
                                <td>{pm(m.totalCreatedFaces)}</td>
                                <td>{6 * n - 20}</td>
                                <td>{pm(m.conflictSum)}</td>
                                <td>{(48 * n * Math.log(n)).toFixed(0)}</td>
                                <td>{m.elapsedMs.median.toFixed(1)}</td>
                            </tr>
                        )))}
                </tbody>
            </table>
        </div>
    )
}

export default ResultsTable

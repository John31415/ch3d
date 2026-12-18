import { HOME_SEED } from './homeData.js'
import { homeStrings as s } from './strings.js'

const { columns: c } = s

function ResultsTable({ rows, seed = HOME_SEED }) {
    return (
        <div
            className="home-table-scroll"
            role="region"
            aria-label={s.tableCaption(seed)}
            tabIndex={0}
        >
            <table className="home-table">
                <caption>{s.tableCaption(seed)}</caption>
                <thead>
                    <tr>
                        <th scope="colgroup" colSpan={2}>Input</th>
                        <th scope="colgroup" colSpan={3}>
                            <span className="home-badge is-measured">{s.experimental}</span>
                        </th>
                        <th scope="colgroup" colSpan={3}>
                            <span className="home-badge is-cited">{s.cited}</span>
                        </th>
                    </tr>
                    <tr>
                        <th scope="col">{c.n}</th>
                        <th scope="col">{c.h}</th>
                        <th scope="col">{c.faces}</th>
                        <th scope="col">{c.edges}</th>
                        <th scope="col">{c.created}</th>
                        <th scope="col">{c.facesBound}</th>
                        <th scope="col">{c.edgesBound}</th>
                        <th scope="col">{c.createdBound}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.n}>
                            <th scope="row">{row.n}</th>
                            <td>{row.h}</td>
                            <td>{row.faces}</td>
                            <td>{row.edges}</td>
                            <td>{row.created}</td>
                            <td>{row.facesBound}</td>
                            <td>{row.edgesBound}</td>
                            <td>{row.createdBound}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default ResultsTable

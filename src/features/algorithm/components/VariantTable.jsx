import StatusBadge from '../../../components/ui/StatusBadge.jsx'
import { VARIANT_COLUMNS as C, VARIANT_ROWS } from '../variantRows.js'

function VariantTable({ rows = VARIANT_ROWS }) {
    return (
        <div className="variant-table-wrap">
            <table className="variant-table">
                <caption className="variant-caption">
                    How this implementation relates to the sources
                </caption>
                <thead>
                    <tr>
                        <th scope="col">{C.topic}</th>
                        <th scope="col">{C.deBerg}</th>
                        <th scope="col">{C.here}</th>
                        <th scope="col">{C.sacks}</th>
                        <th scope="col">{C.status}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.id} data-row={row.id}>
                            <th scope="row">{row.topic}</th>
                            <td data-label={C.deBerg}>{row.deBerg}</td>
                            <td data-label={C.here}>{row.here}</td>
                            <td data-label={C.sacks}>{row.sacks}</td>
                            <td data-label={C.status}>
                                {row.status ? <StatusBadge status={row.status} /> : null}
                                {row.note ? <p className="variant-note">{row.note}</p> : null}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default VariantTable

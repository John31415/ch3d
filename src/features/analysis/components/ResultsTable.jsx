import { Link } from 'react-router-dom'
import StatusBadge from '../../../components/ui/StatusBadge.jsx'
import Cite from '../../../components/ui/Cite.jsx'
import { sectionPath } from '../../../hooks/useSectionScroll'
import { resultsMap } from '../resultsMap.js'
import { SECTION_PATHS } from '../sectionPaths.js'
import { analysisStrings as s } from '../strings.js'

// "Lemma 11.3: E[...]" -> "Lemma 11.3"
const shortLabel = (label) => label.split(':')[0]

function ResultsTable({ rows = resultsMap, sectionPaths = SECTION_PATHS }) {
    const byId = new Map(rows.map((r) => [r.id, r]))
    const c = s.columns

    const renderLabel = (r) => {
        const path = sectionPaths[r.section]
        return path ? <Link to={sectionPath(path, r.section)}>{r.label}</Link> : r.label
    }

    const renderSource = (r) => {
        if (r.source) return <Cite id={r.source.id} locator={r.source.locator} />
        return r.pending ? s.sourcePending : s.ownProof
    }

    return (
        <div className="results-table-wrap">
            <table className="results-table">
                <caption className="results-caption">{s.caption}</caption>
                <thead>
                    <tr>
                        <th scope="col">{c.result}</th>
                        <th scope="col">{c.status}</th>
                        <th scope="col">{c.hypothesis}</th>
                        <th scope="col">{c.source}</th>
                        <th scope="col">{c.dependsOn}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r.id} data-row={r.id}>
                            <th scope="row">{renderLabel(r)}</th>
                            <td><StatusBadge status={r.status} /></td>
                            <td>{r.hypothesis}</td>
                            <td>{renderSource(r)}</td>
                            <td className="results-deps">
                                {r.dependsOn.length > 0
                                    ? r.dependsOn.map((d) => shortLabel(byId.get(d).label)).join(', ')
                                    : s.none}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default ResultsTable
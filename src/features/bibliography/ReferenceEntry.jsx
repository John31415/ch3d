import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sectionPath } from '../../hooks/useSectionScroll'
import { pages, usage } from './bibliographyData.js'
import { toBibtex } from './bibtex.js'
import { strings as s } from './strings.js'

function ReferenceEntry({ id, reference: r }) {
    const [copyLabel, setCopyLabel] = useState(s.copy)
    const bibtex = toBibtex(id, r)
    const used = Object.entries(usage[id] ?? {})
    const meta = [r.publisher, r.edition, r.year, r.isbn && `ISBN ${r.isbn}`].filter(Boolean)

    async function copy() {
        try {
            await navigator.clipboard.writeText(bibtex)
            setCopyLabel(s.copied)
        } catch {
            setCopyLabel(s.copyFailed)
        }
    }

    return (
        <li className="bib-entry" id={id}>
            <p className="bib-key">
                <code>{id}</code>
                <span className={`bib-status is-${r.status}`}>{s.status[r.status]}</span>
            </p>

            <div className="bib-body">
                <h3>{r.title}</h3>
                <p>{r.authors}</p>
                <p className="bib-meta">{meta.join(', ')}</p>
                <p>{r.provides}</p>

                {used.length > 0 && (
                    <dl className="bib-used" aria-label={s.usedIn}>
                        {used.map(([path, ids]) => (
                            <div key={path}>
                                <dt>{pages[path].label}</dt>
                                {ids.map((section) => (
                                    <dd key={section}>
                                        <Link to={sectionPath(path, section)}>
                                            {pages[path].sections[section]}
                                        </Link>
                                    </dd>
                                ))}
                            </div>
                        ))}
                    </dl>
                )}

                <div className="bib-actions">
                    {r.url && (
                        <a href={r.url} target="_blank" rel="noreferrer">
                            {r.doi ? `doi:${r.doi}` : s.open}
                        </a>
                    )}
                    <details>
                        <summary>{s.bibtex}</summary>
                        <pre tabIndex={0}>{bibtex}</pre>
                        <button type="button" onClick={copy} aria-live="polite">
                            {copyLabel}
                        </button>
                    </details>
                </div>
            </div>
        </li>
    )
}

export default ReferenceEntry

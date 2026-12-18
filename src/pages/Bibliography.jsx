import { references } from '../content/references.js'
import useSectionScroll from '../hooks/useSectionScroll'
import ReferenceEntry from '../features/bibliography/ReferenceEntry'
import { usage } from '../features/bibliography/bibliographyData.js'
import { strings as s } from '../features/bibliography/strings.js'
import '../styles/bibliography.css'

const entries = Object.entries(references)
const cited = entries.filter(([key]) => usage[key])
const further = entries.filter(([key]) => !usage[key])

const list = (items) => (
    <ul className="bib-list">
        {items.map(([key, reference]) => (
            <ReferenceEntry key={key} id={key} reference={reference} />
        ))}
    </ul>
)

function Bibliography() {
    useSectionScroll()

    return (
        <div className="bib-page">
            <header>
                <h1>{s.title}</h1>
                <p className="bib-meta">{s.lead}</p>
            </header>

            <section aria-labelledby="bib-cited">
                <h2 id="bib-cited">{s.cited}</h2>
                {list(cited)}
            </section>

            <section aria-labelledby="bib-further">
                <h2 id="bib-further">{s.further}</h2>
                <p className="bib-meta">{s.furtherLead}</p>
                {Object.entries(s.groups).map(([kind, label]) => {
                    const items = further.filter(([, r]) => r.kind === kind)
                    if (items.length === 0) return null

                    return (
                        <div key={kind}>
                            <h4>{label}</h4>
                            {list(items)}
                        </div>
                    )
                })}
            </section>
        </div>
    )
}

export default Bibliography

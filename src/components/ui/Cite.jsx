import { Link, useInRouterContext } from 'react-router-dom'
import { references, formatCitation } from '../../content/references.js'
import { sectionPath } from '../../hooks/useSectionScroll'

// Inline citation. Links to the Bibliography entry when rendered inside a
// router (the Bibliography page itself arrives in F6). An unknown key does not
// throw: it renders a visible marker so it cannot go unnoticed.
function Cite({ id, locator }) {
    const inRouter = useInRouterContext()
    const ref = references[id]

    if (!ref) {
        return <span className="cite is-missing">[missing citation: {id}]</span>
    }

    const label = formatCitation(id, locator)
    const title = `${ref.authors}. ${ref.title}.`

    if (!inRouter) {
        return <cite className="cite" title={title}>{label}</cite>
    }

    return (
        <cite className="cite" title={title}>
            <Link to={sectionPath('/bibliography', id)}>{label}</Link>
        </cite>
    )
}

export default Cite
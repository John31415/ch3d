import { Link } from 'react-router-dom'
import useSectionScroll, { sectionPath } from '../hooks/useSectionScroll'
import ConceptSection from '../features/foundations/components/ConceptSection'
import ResultsTable from '../features/analysis/components/ResultsTable.jsx'
import { analysisStrings as s } from '../features/analysis/strings.js'
import Cite from '../components/ui/Cite.jsx'
import '../styles/content.css'
import '../styles/foundations.css'
import '../styles/analysis.css'

// `foundations-page` is reused for the numbered-section layout and the index
// (to be renamed to a shared class in F8, like Algorithm).
function Analysis() {
  useSectionScroll()
  return (
    <article className="analysis-page foundations-page">
      <header className="page-header">
        <span className="section-eyebrow">{s.eyebrow}</span>
        <h1>{s.title}</h1>
        <p>
          {s.lead} The reference analysis is <Cite id="deBerg2008" locator="ch. 11.3" />.
        </p>
      </header>

      <nav className="section-index" aria-label="Analysis sections">
        <Link to={sectionPath('/analysis', 'results-map')}>00. {s.mapTitle}</Link>
      </nav>

      <ConceptSection
        id="results-map"
        number="00"
        title={s.mapTitle}
        description={s.mapDescription}
        wide={<ResultsTable />}
      >
        <p>
          <strong>General position</strong> means that no four points of the input are
          coplanar. Under it the hull is simplicial and unique, so the sources and this
          implementation compute the same object. Results that need it say so; results
          without that hypothesis hold for the variant that does not merge coplanar faces.
        </p>
        <p>
          <strong>Status</strong> tells where each claim stands: proved on this site,
          a textbook exercise proved here, cited from a source, or measured. A measurement
          is evidence, never a proof.
        </p>
      </ConceptSection>
    </article>
  )
}

export default Analysis
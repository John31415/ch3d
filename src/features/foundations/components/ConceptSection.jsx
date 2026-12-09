import StatusBadge from '../../../components/ui/StatusBadge.jsx'
import Callout from '../../../components/ui/Callout.jsx'

// `aside`: figure shown in a fixed right-hand column on wide screens. It is
// sticky only inside `concept-main`, so it never overlaps what follows.
// `wide`: full-width content (proofs, long formulas) after the main block.
function ConceptSection({ id, number, title, description, status, why, aside, wide, children }) {
  return (
    <section id={id} className="concept-section">
      <span className="section-number">{number}</span>
      <div className={`concept-main${aside ? ' has-aside' : ''}`}>
        <div className="concept-text">
          <div className="concept-heading">
            <h2>{title}</h2>
            {status ? <StatusBadge status={status} /> : null}
          </div>
          {description ? <p className="concept-description">{description}</p> : null}
          <div className="concept-content">{children}</div>
        </div>
        {aside ? <div className="concept-aside">{aside}</div> : null}
      </div>
      {wide ? <div className="concept-wide">{wide}</div> : null}
      {why ? <Callout>{why}</Callout> : null}
    </section>
  )
}

export default ConceptSection
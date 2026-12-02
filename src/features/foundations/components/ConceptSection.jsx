function ConceptSection({ id, number, title, description, children }) {
  return (
    <section id={id} className="concept-section">
      <span className="section-number">{number}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="concept-content">{children}</div>
    </section>
  )
}

export default ConceptSection

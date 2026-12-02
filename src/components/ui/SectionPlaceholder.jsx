function SectionPlaceholder({ eyebrow, title, description }) {
    return (
        <section className="section-placeholder">
            <span className="section-eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
        </section>
    )
}

export default SectionPlaceholder
